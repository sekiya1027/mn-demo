// 公開フォームの送信(ULTRA CMS)。Contact Form 7(6.1)の index.js と同じ見た目になるように、
// 状態クラス(submitting / invalid / unaccepted / spam / sent / failed)、項目ごとのエラー(.wpcf7-not-valid-tip)、
// 応答メッセージ(.wpcf7-response-output)、読み上げ用(.screen-reader-response)を出す。
// 送信先は form の action(POST /api/forms/:kind)。応答は CF7 の REST と同じ { status, message, invalid_fields }
(() => {
  "use strict";

  const STATUS = {
    init: "init",
    validation_failed: "invalid",
    acceptance_missing: "unaccepted",
    spam: "spam",
    aborted: "aborted",
    mail_sent: "sent",
    mail_failed: "failed",
    submitting: "submitting",
    resetting: "resetting",
  };
  const FALLBACK_ERROR = "メッセージの送信に失敗しました。後でまたお試しください。";

  // CF7 と同じ名前・同じ中身(detail)のイベントを form に発火する(bubbles)。
  // GA4 の計測(common/js/analytics.js)は document で wpcf7mailsent を待ち、detail.contactFormId を form_id に使う
  function dispatch(form, type, detail) {
    form.dispatchEvent(new CustomEvent(`wpcf7${type}`, { bubbles: true, detail }));
  }

  function detailOf(form, formData, extra) {
    return {
      contactFormId: Number(form.dataset.contactFormId) || null,
      pluginVersion: null,
      contactFormLocale: "ja",
      unitTag: form.dataset.ucmsForm || null,
      containerPostId: null,
      status: form.getAttribute("data-status"),
      inputs: Array.from(formData, ([name, value]) => !/^_/.test(name) && { name, value }).filter(Boolean),
      formData,
      ...extra,
    };
  }

  function setStatus(form, status) {
    const next = STATUS[status] || status;
    const prev = form.getAttribute("data-status");
    form.setAttribute("data-status", next);
    form.classList.add(next);
    if (prev && prev !== next) {
      form.classList.remove(prev);
      dispatch(form, "statuschanged", { contactFormId: Number(form.dataset.contactFormId) || null, status: next, prevStatus: prev });
    }
    return next;
  }

  function errorId(form, name) {
    return `${form.dataset.ucmsForm || "form"}-ve-${name}`.replace(/[^0-9a-z_-]+/gi, "");
  }

  function clearField(form, name) {
    const parent = form.closest(".wpcf7");
    parent?.querySelector(`.screen-reader-response ul li#${errorId(form, name)}`)?.remove();
    form.querySelectorAll(`.wpcf7-form-control-wrap[data-name="${name}"]`).forEach((wrap) => {
      wrap.querySelector(".wpcf7-not-valid-tip")?.remove();
      wrap.querySelectorAll("[aria-invalid]").forEach((el) => el.setAttribute("aria-invalid", "false"));
      wrap.querySelectorAll(".wpcf7-form-control").forEach((el) => {
        el.removeAttribute("aria-describedby");
        el.classList.remove("wpcf7-not-valid");
      });
    });
  }

  function invalidateField(form, name, message) {
    const id = errorId(form, name);
    const li = document.createElement("li");
    li.id = id;
    li.textContent = message;
    form.closest(".wpcf7")?.querySelector(".screen-reader-response ul")?.appendChild(li);
    form.querySelectorAll(`.wpcf7-form-control-wrap[data-name="${name}"]`).forEach((wrap) => {
      const tip = document.createElement("span");
      tip.classList.add("wpcf7-not-valid-tip");
      tip.setAttribute("aria-hidden", "true");
      tip.textContent = message;
      wrap.appendChild(tip);
      wrap.querySelectorAll("[aria-invalid]").forEach((el) => el.setAttribute("aria-invalid", "true"));
      wrap.querySelectorAll(".wpcf7-form-control").forEach((el) => {
        el.classList.add("wpcf7-not-valid");
        el.setAttribute("aria-describedby", id);
      });
    });
  }

  function clearAll(form) {
    form.querySelectorAll(".wpcf7-form-control-wrap[data-name]").forEach((wrap) => clearField(form, wrap.dataset.name));
    const status = form.closest(".wpcf7")?.querySelector('.screen-reader-response [role="status"]');
    if (status) status.textContent = "";
    form.querySelectorAll(".wpcf7-response-output").forEach((el) => (el.textContent = ""));
  }

  function showMessage(form, message) {
    form.closest(".wpcf7")?.querySelector('.screen-reader-response [role="status"]')?.insertAdjacentText("beforeend", message);
    form.querySelectorAll(".wpcf7-response-output").forEach((el) => (el.innerText = message));
  }

  // 同意チェックが外れている間は送信ボタンを押せない(CF7 と同じ)
  function updateAcceptance(form) {
    if (!form.querySelector(".wpcf7-acceptance")) return;
    let accepted = true;
    form.querySelectorAll(".wpcf7-acceptance").forEach((el) => {
      if (!accepted || el.classList.contains("optional")) return;
      const box = el.querySelector('input[type="checkbox"]');
      if (box && !box.checked) accepted = false;
    });
    form.querySelectorAll(".wpcf7-submit").forEach((btn) => (btn.disabled = !accepted));
  }

  // エラー表示中の項目は、入力されたらエラーを消す(CF7 は入力のたびに検証し直す。ここでは空欄エラーの解消だけ見る)
  function recheck(form, target) {
    const wrap = target.closest(".wpcf7-form-control-wrap[data-name]");
    if (!wrap || !wrap.querySelector(".wpcf7-not-valid-tip")) return;
    const inputs = [...wrap.querySelectorAll("input, select, textarea")];
    const filled = inputs.some((el) => ((el.type === "checkbox" || el.type === "radio") ? el.checked : el.value.trim() !== ""));
    if (filled) clearField(form, wrap.dataset.name);
  }

  async function submit(form) {
    clearAll(form);
    setStatus(form, "submitting");
    await waitTurnstile(form);
    const elapsed = form.querySelector('input[name="_ucms_elapsed"]');
    if (elapsed) elapsed.value = String(Date.now() - Number(form.dataset.ucmsStartedAt || Date.now()));
    const formData = new FormData(form);
    dispatch(form, "beforesubmit", detailOf(form, formData));
    let res;
    try {
      const response = await fetch(form.action, { method: "POST", body: formData, headers: { Accept: "application/json" } });
      res = await response.json();
    } catch (e) {
      console.error(e);
      res = { status: "mail_failed", message: FALLBACK_ERROR };
    }
    if (res.contact_form_id) form.dataset.contactFormId = String(res.contact_form_id);
    const status = setStatus(form, res.status || "mail_failed");
    // CF7 と同じ順: 結果ごとのイベント(wpcf7invalid / wpcf7mailsent など)→ wpcf7submit → 表示の更新
    const detail = detailOf(form, formData, { status: res.status, apiResponse: res });
    if (["invalid", "unaccepted", "spam", "aborted"].includes(status)) dispatch(form, status, detail);
    else if (status === "sent" || status === "failed") dispatch(form, `mail${status}`, detail);
    dispatch(form, "submit", detail);
    (res.invalid_fields || []).forEach((f) => invalidateField(form, f.field, f.message));
    showMessage(form, res.message || FALLBACK_ERROR);
    if (status === "sent") {
      // CF7 は送信成功で入力を空に戻し(resetting)、状態は sent のまま残す
      form.reset();
      setStatus(form, "resetting");
      setStatus(form, "mail_sent");
      updateAcceptance(form);
    }
    if (window.turnstile && form.ucmsTurnstile !== undefined) window.turnstile.reset(form.ucmsTurnstile);
  }

  // Turnstile(見えないモード)。サイトキーは /api/forms/config から。無効(ローカル)なら何もしない
  let turnstileReady = null;
  function loadTurnstile(siteKey) {
    if (!turnstileReady) {
      turnstileReady = new Promise((resolve) => {
        window.__ucmsTurnstileLoaded = () => resolve(window.turnstile);
        const s = document.createElement("script");
        s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__ucmsTurnstileLoaded";
        s.async = true;
        document.head.appendChild(s);
      });
    }
    return turnstileReady;
  }

  async function setupTurnstile(form) {
    let siteKey = null;
    try {
      siteKey = (await (await fetch("/api/forms/config", { headers: { Accept: "application/json" } })).json()).turnstileSiteKey;
    } catch (e) {
      console.error(e);
    }
    if (!siteKey) return;
    const box = document.createElement("div");
    box.className = "cf-turnstile";
    form.querySelector(".submit")?.before(box);
    const ts = await loadTurnstile(siteKey);
    form.ucmsTurnstile = ts.render(box, { sitekey: siteKey, appearance: "interaction-only", "response-field-name": "cf-turnstile-response" });
  }

  // トークンが出るまで最大 10 秒待つ
  async function waitTurnstile(form) {
    if (form.ucmsTurnstile === undefined || !window.turnstile) return;
    for (let i = 0; i < 50 && !window.turnstile.getResponse(form.ucmsTurnstile); i++) await new Promise((r) => setTimeout(r, 200));
  }

  function init(form) {
    form.dataset.ucmsStartedAt = String(Date.now());
    form.closest(".wpcf7")?.classList.replace("no-js", "js");
    // 「1 つだけ選べる」チェックボックス
    form.querySelectorAll(".wpcf7-exclusive-checkbox").forEach((group) => {
      group.addEventListener("change", (e) => {
        const name = e.target.getAttribute("name");
        form.querySelectorAll(`input[type="checkbox"][name="${name}"]`).forEach((el) => {
          if (el !== e.target) el.checked = false;
        });
      });
    });
    updateAcceptance(form);
    setupTurnstile(form);
    form.addEventListener("change", (e) => {
      updateAcceptance(form);
      if (e.target.closest(".wpcf7-form-control")) recheck(form, e.target);
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (form.getAttribute("data-status") === "submitting") return;
      submit(form);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".wpcf7 > form[data-ucms-form]").forEach(init);
  });
})();
