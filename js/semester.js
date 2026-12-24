(function (global) {
  "use strict";

  const { CONFIG, Storage, UI, Validate } = global.SketchShop;
  const courses = [
    {
      id: "it-logic",
      major: "Công nghệ thông tin",
      term: 1,
      name: "Toán rời rạc",
      required: ["prd-01"],
      extra: ["prd-02", "prd-08"],
    },
    {
      id: "it-web",
      major: "Công nghệ thông tin",
      term: 1,
      name: "Lập trình Web",
      required: ["prd-04"],
      extra: ["prd-13"],
    },
    {
      id: "it-stats",
      major: "Công nghệ thông tin",
      term: 2,
      name: "Thống kê ứng dụng",
      required: ["prd-08"],
      extra: ["prd-01", "prd-16"],
    },
    {
      id: "math-algebra",
      major: "Sư phạm Toán",
      term: 1,
      name: "Đại số cơ sở",
      required: ["prd-02", "prd-03"],
      extra: ["prd-01"],
    },
    {
      id: "math-edu",
      major: "Sư phạm Toán",
      term: 2,
      name: "Phương pháp dạy Toán",
      required: ["prd-11"],
      extra: ["prd-02", "prd-09"],
    },
    {
      id: "sci-phys",
      major: "Sư phạm Khoa học tự nhiên",
      term: 1,
      name: "Vật lý cơ sở",
      required: ["prd-05"],
      extra: ["prd-08"],
    },
    {
      id: "sci-bio",
      major: "Sư phạm Khoa học tự nhiên",
      term: 2,
      name: "Hóa sinh cơ bản",
      required: ["prd-06", "prd-07"],
      extra: ["prd-16"],
    },
    {
      id: "edu-intro",
      major: "Giáo dục học",
      term: 1,
      name: "Nhập môn giáo dục",
      required: ["prd-09", "prd-10"],
      extra: ["prd-15"],
    },
    {
      id: "edu-method",
      major: "Giáo dục học",
      term: 2,
      name: "Lý luận dạy học",
      required: ["prd-11"],
      extra: ["prd-10", "prd-16", "prd-32"],
    },
    {
      id: "it-data",
      major: "Công nghệ thông tin",
      term: 2,
      name: "Cấu trúc dữ liệu",
      required: ["prd-23"],
      extra: ["prd-24", "prd-26"],
    },
    {
      id: "math-analysis",
      major: "Sư phạm Toán",
      term: 1,
      name: "Giải tích",
      required: ["prd-25"],
      extra: ["prd-02"],
    },
    {
      id: "sci-light",
      major: "Sư phạm Khoa học tự nhiên",
      term: 1,
      name: "Ánh sáng và thiên văn",
      required: ["prd-29"],
      extra: ["prd-27", "prd-05"],
    },
    {
      id: "sci-env",
      major: "Sư phạm Khoa học tự nhiên",
      term: 2,
      name: "Môi trường và sinh thái",
      required: ["prd-30"],
      extra: ["prd-28"],
    },
    {
      id: "edu-preschool",
      major: "Giáo dục học",
      term: 2,
      name: "Giáo dục mầm non",
      required: ["prd-21"],
      extra: ["prd-22", "prd-09"],
    },
    {
      id: "eng-reading",
      major: "Ngôn ngữ Anh",
      term: 1,
      name: "Đọc hiểu học thuật",
      required: ["prd-13"],
      extra: ["prd-36"],
    },
    {
      id: "eng-writing",
      major: "Ngôn ngữ Anh",
      term: 2,
      name: "Viết luận",
      required: ["prd-33"],
      extra: ["prd-13", "prd-16"],
    },
    {
      id: "asia-intro",
      major: "Đông phương học",
      term: 1,
      name: "Văn hóa và ngôn ngữ",
      required: ["prd-31"],
      extra: ["prd-12", "prd-34"],
    },
    {
      id: "asia-japanese",
      major: "Đông phương học",
      term: 2,
      name: "Tiếng Nhật giao tiếp",
      required: ["prd-35"],
      extra: ["prd-14"],
    },
  ];
  const key = CONFIG.STORAGE_KEYS.semester;
  const owner = Storage.getCurrentUser()?.id || "guest";
  const byId = (id) => document.getElementById(id);
  const major = byId("semester-major");
  const term = byId("semester-term");
  const course = byId("semester-course");
  const books = byId("semester-books");
  const budget = byId("semester-budget");
  const action = byId("add-semester");
  const message = byId("semester-message");

  function plans() {
    const rows = Storage.readJson(key, []);
    return Array.isArray(rows)
      ? rows.filter((row) => typeof row?.userId === "string")
      : [];
  }

  const saved = plans().find((row) => row.userId === owner) || {};
  const ids = new Set(courses.flatMap((c) => [...c.required, ...c.extra]));
  const selection = (list) =>
    new Set(Array.isArray(list) ? list.filter((id) => ids.has(id)) : []);
  const owned = selection(saved.owned);
  const skipped = selection(saved.skipped);
  const initial =
    courses.find((c) => c.id === saved.course) ||
    courses.find((c) => c.major === saved.major && c.term === saved.term) ||
    courses[0];
  let rows = [];
  let suggested = [];

  function save() {
    const state = {
      userId: owner,
      major: major.value,
      term: Number(term.value),
      course: course.value,
      budget:
        budget.validity.valid && Number.isSafeInteger(budget.valueAsNumber)
          ? budget.valueAsNumber
          : null,
      owned: [...owned],
      skipped: [...skipped],
    };
    try {
      Storage.writeJson(key, [
        ...plans().filter((row) => row.userId !== owner),
        state,
      ]);
    } catch {
      message.textContent =
        "Chưa lưu được dự toán. Hãy kiểm tra dung lượng trình duyệt.";
    }
  }

  function updateTerms() {
    term.replaceChildren();
    for (const n of new Set(
      courses.filter((c) => c.major === major.value).map((c) => c.term),
    )) {
      term.add(new Option(`Học kỳ ${n}`, n));
    }
  }

  function wanted() {
    return rows.filter(
      (p) => p.stock > 0 && !owned.has(p.id) && !(p.extra && skipped.has(p.id)),
    );
  }

  function estimate() {
    const chosen = wanted();
    const total = chosen.reduce((sum, p) => sum + p.price, 0);
    byId("semester-total").textContent = UI.formatVND(total);
    const inCart = new Set(Storage.getCart().items.map((i) => i.productId));
    const count = chosen.filter((p) => !inCart.has(p.id)).length;
    action.textContent = count
      ? `Thêm ${count} cuốn vào giỏ`
      : chosen.length
        ? "Đã có trong giỏ"
        : "Chưa chọn sách";
    const invalid =
      !budget.validity.valid ||
      (budget.value !== "" && !Number.isSafeInteger(budget.valueAsNumber));
    action.disabled = !count || invalid;
    if (invalid)
      Validate.showFieldError(budget, "Nhập số nguyên từ 0 trở lên.");
    else Validate.clearFieldError(budget);
    const balance = byId("budget-balance");
    const gap = budget.value && !invalid ? total - budget.valueAsNumber : null;
    balance.textContent =
      gap === null
        ? `${chosen.length} cuốn cần mua`
        : `${gap > 0 ? "Còn thiếu" : "Còn dư"} ${UI.formatVND(Math.abs(gap))}`;
    balance.classList.toggle("over-budget", gap > 0);
    suggested = [];
    let reduction = 0;
    for (const p of chosen
      .filter((p) => p.extra)
      .sort((a, b) => b.price - a.price)) {
      if (gap === null || reduction >= gap) break;
      suggested.push(p);
      reduction += p.price;
    }
    byId("budget-suggestion").hidden = !suggested.length;
    if (suggested.length) {
      const after =
        gap > reduction
          ? ` Vẫn thiếu ${UI.formatVND(gap - reduction)} cho sách bắt buộc.`
          : "";
      byId("budget-preview").textContent =
        `${suggested.map((p) => p.name).join(", ")}. Giảm ${UI.formatVND(reduction)}.${after}`;
    } else if (gap > 0) {
      balance.textContent += " · Không còn sách tham khảo để tạm bỏ.";
    }
  }

  function render() {
    const active = courses.filter((c) =>
      course.value
        ? c.id === course.value
        : c.major === major.value && c.term === Number(term.value),
    );
    const required = new Set(active.flatMap((c) => c.required));
    const all = new Set([...required, ...active.flatMap((c) => c.extra)]);
    rows = Storage.getProducts()
      .filter((p) => all.has(p.id))
      .map((p) => ({
        id: p.id,
        name: p.name,
        image: p.image,
        stock: p.stock,
        price: Storage.getEffectivePrice(p),
        extra: !required.has(p.id),
      }));
    books.innerHTML = [false, true]
      .map((extra) => {
        const group = rows.filter((p) => p.extra === extra);
        return `<section class="sketch-panel book-group">
                <h2>${extra ? "Tham khảo" : "Bắt buộc"} <small>· ${group.length} cuốn</small></h2>
                ${
                  group
                    .map(
                      (p) => `
                    <div class="semester-book">
                        <img width="54" height="72" alt="" src="${UI.escapeHtml(CONFIG.assetUrl(p.image))}">
                        <div>
                            <a href="product.html?id=${encodeURIComponent(p.id)}">${UI.escapeHtml(p.name)}</a>
                            <p>${UI.formatVND(p.price)}${p.stock ? "" : " · Hết hàng"}</p>
                        </div>
                        <div class="book-choices">
                            <label><input type="checkbox" data-owned="${p.id}" ${owned.has(p.id) ? "checked" : ""} aria-label="Đã có ${UI.escapeHtml(p.name)}"> Đã có</label>
                            ${extra ? `<label><input type="checkbox" data-skip="${p.id}" ${skipped.has(p.id) ? "checked" : ""} ${owned.has(p.id) ? "disabled" : ""} aria-label="Tạm bỏ ${UI.escapeHtml(p.name)}"> Tạm bỏ</label>` : ""}
                        </div>
                    </div>`,
                    )
                    .join("") || "<p>Chưa có sách trong danh mục.</p>"
                }
            </section>`;
      })
      .join("");
    estimate();
  }

  for (const name of new Set(courses.map((c) => c.major)))
    major.add(new Option(name, name));
  major.value = initial.major;
  updateTerms();
  term.value = String(initial.term);
  course.add(new Option("Tất cả trong học kỳ", ""));
  for (const c of courses)
    course.add(new Option(`${c.name} · ${c.major} / HK${c.term}`, c.id));
  if (initial.id === saved.course) course.value = saved.course;
  if (Number.isSafeInteger(saved.budget) && saved.budget >= 0)
    budget.value = saved.budget;
  for (const select of [major, term, course]) {
    select.addEventListener("change", () => {
      if (select !== course) course.value = "";
      if (select === major) updateTerms();
      const selected = courses.find((c) => c.id === course.value);
      if (selected) {
        major.value = selected.major;
        updateTerms();
        term.value = String(selected.term);
      }
      message.textContent = "";
      render();
      save();
    });
  }
  books.addEventListener("change", (event) => {
    const input = event.target;
    const { owned: id, skip } = input.dataset;
    const set = id ? owned : skipped;
    if (input.checked) set.add(id || skip);
    else set.delete(id || skip);
    const other = input.closest(".book-choices").querySelector("[data-skip]");
    if (id && other) {
      other.disabled = input.checked;
      other.checked = false;
      skipped.delete(id);
    }
    message.textContent = "";
    estimate();
    save();
  });
  budget.addEventListener("input", () => {
    estimate();
    save();
  });
  byId("apply-suggestion").addEventListener("click", () => {
    for (const p of suggested) skipped.add(p.id);
    message.textContent =
      "Đã tạm bỏ sách tham khảo. Bỏ tích “Tạm bỏ” để thêm lại.";
    render();
    save();
  });
  action.addEventListener("click", () => {
    const cart = Storage.getCart();
    const products = Storage.getProducts();
    const additions = wanted().filter(
      (p) => !cart.items.some((i) => i.productId === p.id),
    );
    if (
      additions.some(
        (p) =>
          !products.some(
            (item) =>
              item.id === p.id &&
              item.stock > 0 &&
              Storage.getEffectivePrice(item) === p.price,
          ),
      )
    ) {
      render();
      message.textContent =
        "Giá hoặc tồn kho đã thay đổi. Hãy kiểm tra dự toán mới.";
      return;
    }
    for (const p of additions)
      cart.items.push({ productId: p.id, quantity: 1 });
    try {
      Storage.saveCart(cart);
    } catch {
      message.textContent =
        "Không lưu được giỏ hàng. Hãy kiểm tra dung lượng trình duyệt.";
      return;
    }
    UI.updateCartBadge(true);
    message.textContent = `Đã thêm ${additions.length} cuốn. Giỏ cũ và mã ưu đãi được giữ nguyên.`;
    estimate();
  });
  global.addEventListener("storage", (event) => {
    if (event.key === CONFIG.STORAGE_KEYS.products) render();
    if (event.key === CONFIG.STORAGE_KEYS.cart) estimate();
    if (event.key === CONFIG.STORAGE_KEYS.currentUser) global.location.reload();
  });
  render();
})(window);
