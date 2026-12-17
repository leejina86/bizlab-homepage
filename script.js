/* ==========================================================================
   BIZLAB — 인터랙션 스크립트
   — 30초 자가진단 (분야·이유 계산)
   — FAQ 아코디언
   — 모바일 메뉴 / 헤더 그림자
   — 신청·지원 폼 검증과 전송
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------ *
   * 0. 신청 폼 전송 설정
   *    FORM_ENDPOINT 에 폼 전송 서비스 주소(예: Formspree, Google Apps
   *    Script 웹앱 등)를 넣으면 그쪽으로 POST 합니다.
   *    비워 두면 입력 내용을 담은 메일을 기본 메일 앱으로 열어 드립니다.
   * ------------------------------------------------------------------ */
  var FORM_ENDPOINT = "https://formspree.io/f/mqpblopz"; // Formspree: BIZLAB 상담 및 지원
  var CONTACT_EMAIL = "bizlab0525@gmail.com";

  /* ------------------------------------------------------------------ *
   * 1. 30초 자가진단
   *    각 문항이 가리키는 분야와 이유. 한 문항이 두 분야에 걸릴 수 있고,
   *    같은 분야의 이유는 문항 순서대로 이어 붙습니다.
   * ------------------------------------------------------------------ */
  var FIELDS = [
    "기업 인증",
    "세무·가업승계",
    "재무구조",
    "자금 조달 준비",
    "지식재산",
    "인사·노무",
    "사업모델·공공조달",
    "홈페이지·마케팅",
    "해외 진출",
    "사옥 매입"
  ];

  var ITEMS = [
    [
      { field: "기업 인증", reason: "연구소·전담부서 인정 요건" },
      { field: "세무·가업승계", reason: "R&D 비용 세액공제 대상 여부" }
    ],
    [{ field: "기업 인증", reason: "벤처기업 확인 유형과 재확인 일정" }],
    [{ field: "재무구조", reason: "가지급금 정리 계획과 신용평가 영향" }],
    [{ field: "지식재산", reason: "출원 우선순위와 보호 범위" }],
    [
      { field: "세무·가업승계", reason: "고용 관련 세액공제 요건" },
      { field: "인사·노무", reason: "근로계약·규정 정비와 고용 지원 제도" }
    ],
    [
      { field: "자금 조달 준비", reason: "자금 종류별 준비 자료와 일정" },
      { field: "재무구조", reason: "재무제표·신용등급 사전 점검" }
    ],
    [{ field: "세무·가업승계", reason: "놓친 공제·감면과 경정청구 가능성" }],
    [{ field: "세무·가업승계", reason: "지분·정관·퇴직금 구조와 승계 방식" }]
  ];

  var checkList = document.getElementById("check-list");
  var resultList = document.getElementById("result-list");
  var resultCount = document.getElementById("result-count");
  var resultEmpty = document.getElementById("result-empty");
  var resultCta = document.getElementById("result-cta");

  function selectedItems() {
    if (!checkList) return [];
    return Array.prototype.slice
      .call(checkList.querySelectorAll(".check-item"))
      .map(function (button, index) {
        return { index: index, on: button.getAttribute("aria-pressed") === "true" };
      })
      .filter(function (item) {
        return item.on;
      });
  }

  function buildResult(selected) {
    var groups = {};

    selected.forEach(function (item) {
      ITEMS[item.index].forEach(function (entry) {
        if (!groups[entry.field]) {
          groups[entry.field] = { field: entry.field, reasons: [] };
        }
        groups[entry.field].reasons.push(entry.reason);
      });
    });

    return Object.keys(groups)
      .map(function (key) {
        return groups[key];
      })
      .sort(function (a, b) {
        if (b.reasons.length !== a.reasons.length) {
          return b.reasons.length - a.reasons.length;
        }
        return FIELDS.indexOf(a.field) - FIELDS.indexOf(b.field);
      });
  }

  function renderResult() {
    if (!resultList) return;

    var selected = selectedItems();
    var groups = buildResult(selected);

    resultCount.textContent = "8개 중 " + selected.length + "개 해당";
    resultList.innerHTML = "";

    if (!selected.length) {
      resultEmpty.hidden = false;
      resultCta.classList.remove("is-visible");
      return;
    }

    resultEmpty.hidden = true;
    resultCta.classList.add("is-visible");

    groups.forEach(function (group, index) {
      var li = document.createElement("li");
      li.className = "result-item";

      var field = document.createElement("p");
      field.className = "result-item__field";
      field.innerHTML =
        '<span class="result-item__num">' + (index + 1) + "</span><span>" + group.field + "</span>";

      var reason = document.createElement("p");
      reason.className = "result-item__reason";
      reason.textContent = group.reasons.join(" · ");

      li.appendChild(field);
      li.appendChild(reason);
      resultList.appendChild(li);
    });
  }

  if (checkList) {
    checkList.addEventListener("click", function (event) {
      var button = event.target.closest(".check-item");
      if (!button) return;
      var pressed = button.getAttribute("aria-pressed") === "true";
      button.setAttribute("aria-pressed", pressed ? "false" : "true");
      renderResult();
    });
  }

  renderResult();

  /* ------------------------------------------------------------------ *
   * 2. FAQ 아코디언
   * ------------------------------------------------------------------ */
  Array.prototype.forEach.call(document.querySelectorAll(".faq-item__q"), function (button) {
    button.addEventListener("click", function () {
      var item = button.parentElement;
      var isOpen = item.classList.toggle("is-open");
      button.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  });

  /* ------------------------------------------------------------------ *
   * 3. 모바일 메뉴 · 헤더 그림자 · 부드러운 이동
   * ------------------------------------------------------------------ */
  var menuToggle = document.querySelector(".menu-toggle");
  var mobileMenu = document.getElementById("mobile-menu");

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      var open = mobileMenu.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    mobileMenu.addEventListener("click", function (event) {
      if (event.target.tagName === "A") {
        mobileMenu.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  var header = document.getElementById("site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 4);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------ *
   * 4. 폼 검증 · 전송
   * ------------------------------------------------------------------ */
  function markError(field, hasError) {
    var wrapper = field.closest(".field");
    if (wrapper) wrapper.classList.toggle("has-error", hasError);
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function validate(form) {
    var ok = true;

    Array.prototype.forEach.call(form.querySelectorAll("input[required], select[required], textarea[required]"), function (field) {
      var value = (field.value || "").trim();
      var fieldOk = value !== "";

      if (fieldOk && field.type === "email") fieldOk = isValidEmail(value);
      if (fieldOk && field.type === "checkbox") fieldOk = field.checked;

      if (field.type === "checkbox") {
        var box = field.closest(".consent") || field.closest(".chip");
        var error = form.querySelector("#consent-error, #c-consent-error");
        if (error) error.style.display = fieldOk ? "none" : "block";
        if (box) box.style.outline = "";
      } else {
        markError(field, !fieldOk);
      }

      if (!fieldOk) ok = false;
    });

    return ok;
  }

  function collect(form) {
    var data = new FormData(form);
    var lines = [];

    Array.prototype.forEach.call(form.querySelectorAll(".field"), function (field) {
      var label = field.querySelector("label, .field__legend");
      if (!label) return;
      var name = label.textContent.replace(/\((필수|선택)\)/g, "").trim();
      var input = field.querySelector("input:not([type=checkbox]), select, textarea");
      if (!input) return;
      var value = (input.value || "").trim();
      if (value) lines.push(name + ": " + value);
    });

    var interests = data.getAll("interest");
    if (interests.length) lines.push("관심 분야: " + interests.join(", "));

    return lines;
  }

  function openMail(lines, formName) {
    var subject = encodeURIComponent("[비즈랩] " + formName);
    var body = encodeURIComponent(lines.join("\n"));
    window.location.href = "mailto:" + CONTACT_EMAIL + "?subject=" + subject + "&body=" + body;
  }

  function showStatus(el, title, html) {
    if (!el) return;
    el.innerHTML = "<strong>" + title + "</strong>" + html;
    el.classList.add("is-visible");
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function handleForm(form, statusEl, formName) {
    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!validate(form)) {
        var firstError = form.querySelector(".has-error input, .has-error select, .has-error textarea");
        if (firstError) firstError.focus({ preventScroll: false });
        return;
      }

      var lines = collect(form);
      var submitButton = form.querySelector("button[type=submit]");
      if (submitButton) submitButton.disabled = true;

      if (!FORM_ENDPOINT) {
        openMail(lines, formName);
        showStatus(
          statusEl,
          formName + " 내용이 준비되었습니다.",
          "<p>메일 앱이 열리면 그대로 보내 주세요. 열리지 않으면 <a href=\"mailto:" +
            CONTACT_EMAIL +
            '"><strong>' +
            CONTACT_EMAIL +
            "</strong></a> 또는 <a href=\"tel:15335492\"><strong>1533-5492</strong></a>로 연락 주시면 됩니다.</p>"
        );
        if (submitButton) submitButton.disabled = false;
        return;
      }

      var payload = new FormData(form);
      payload.append("_subject", "[비즈랩] " + formName);

      fetch(FORM_ENDPOINT, {
        method: "POST",
        body: payload,
        headers: { Accept: "application/json" }
      })
        .then(function (response) {
          if (!response.ok) throw new Error("submit-failed");
          form.reset();
          showStatus(
            statusEl,
            "접수되었습니다.",
            "<p>담당 매니저가 영업일 기준 하루 안에 연락드립니다. 급하시면 <strong>1533-5492</strong>로 전화 주세요.</p>"
          );
        })
        .catch(function () {
          showStatus(
            statusEl,
            "전송에 실패했습니다.",
            "<p>잠시 뒤 다시 시도하시거나 <strong>1533-5492</strong>로 전화 주세요.</p>"
          );
        })
        .then(function () {
          if (submitButton) submitButton.disabled = false;
        });
    });
  }

  handleForm(document.getElementById("apply-form"), document.getElementById("apply-status"), "무료 기업진단 신청");
  handleForm(document.getElementById("career-form"), document.getElementById("career-status"), "채용 지원");
})();
