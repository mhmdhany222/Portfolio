// =====  dark=====
const themeBtn = document.createElement("button");
themeBtn.className = "theme-toggle";
const themeLi = document.createElement("li");
themeLi.append(themeBtn);
document.querySelector(".nav-links").append(themeLi);

function applyTheme(dark) {
  document.body.classList.toggle("dark", dark);//if the class exist delete it otherwise add it
  themeBtn.textContent = dark ? "Light Mode" : "Dark Mode"; //same as the toggle
  localStorage.setItem("theme", dark ? "dark" : "light"); //
}
themeBtn.addEventListener("click", function () {
  applyTheme(!document.body.classList.contains("dark"));
});
applyTheme(localStorage.getItem("theme") === "dark");

// ===== linkline =====
const currentPage = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".nav-links a").forEach(function (link) {
  link.classList.toggle("active", link.getAttribute("href") === currentPage);
});

// =====  =====
const form = document.querySelector(".contact-form");
if (form) {
  const KEY = "contactMessages";
  let messages = JSON.parse(localStorage.getItem(KEY)) || [];
  let filterText = "";
  form.setAttribute("novalidate", "");

  // 
  const title = document.createElement("h2");
  title.className = "section-title";
  title.textContent = "Saved Messages";

  const searchInput = document.createElement("input");
  searchInput.type = "search";
  searchInput.placeholder = "Search messages...";
  searchInput.className = "msg-search";

  const list = document.createElement("ul");
  list.className = "message-list";

  const status = document.createElement("p");
  form.append(status);
  form.parentElement.append(title, searchInput, list);

  // 
  const fields = form.querySelectorAll("#name, #email, #password, #message-text");
  fields.forEach(function (field) {
    const hint = document.createElement("small");
    hint.className = "error-hint";
    field.insertAdjacentElement("afterend", hint);
  });

  function setError(field, text) {
    field.nextElementSibling.textContent = text;
    if (text !== "") field.classList.add("invalid");
    else field.classList.remove("invalid");
  }

  // 
  function check(id, ok, msg) {
    setError(document.getElementById(id), ok ? "" : msg);
    return ok;
  }

  function save() {
    localStorage.setItem(KEY, JSON.stringify(messages));
  }

  // 
  function createItem(item) {
    const tpl = document.getElementById("message-template");
    const li = tpl.content.querySelector("li").cloneNode(true);
    li.dataset.id = item.id;
    li.classList.toggle("done", item.done);
    li.querySelector(".msg-title").textContent = item.name + " (" + item.email + ")";
    li.querySelector(".msg-text").textContent = item.message;
    li.querySelector(".done-btn").textContent = item.done ? "Undo" : "Mark done";
    return li;
  }

  // Redraws the whole list from the messages array
  function render() {
    const fragment = document.createDocumentFragment();
    const visible = messages.filter(function (item) {
      return (item.name + " " + item.message).toLowerCase().includes(filterText);
    });
    if (visible.length === 0) {
      const empty = document.createElement("li");
      empty.textContent = "No messages to show.";
      fragment.append(empty);
    } else {
      visible.forEach(function (item) {
        fragment.append(createItem(item));
      });
    }
    list.replaceChildren(fragment);
    list.dataset.count = list.children.length;
  }

  // Submit: read values, validate, save
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const data = new FormData(form);
    const name = data.get("name").trim();
    const email = data.get("email").trim();
    const password = data.get("password");
    const message = data.get("message").trim();

    const valid = [
      check("name", name !== "", "Please enter your name."),
      check("email", email.includes("@") && email.includes("."), "Please enter a valid email."),
      check("password", password.length >= 8, "Password must be at least 8 characters."),
      check("message-text", message.length >= 5, "Message must be at least 5 characters.")
    ].every(Boolean);

    if (!valid) {
      status.textContent = "Please fix the errors above.";
      status.style.color = "#c0392b";
      return;
    }
    status.style.color = "";

    // Password is checked but never saved
    messages.unshift({ id: Date.now(), name: name, email: email, message: message, done: false });
    save();
    render();
    form.reset();
    status.textContent = "Thanks, " + name + "! Your message was saved below.";
  });

  // Event delegation: one listener on the list handles every button
  list.addEventListener("click", function (e) {
    const btn = e.target.closest("button");
    if (!btn) return;
    const id = Number(btn.closest("li").dataset.id);
    if (btn.classList.contains("delete-btn")) {
      btn.closest("li").remove();
      messages = messages.filter(function (item) { return item.id !== id; });
    } else {
      const item = messages.find(function (item) { return item.id === id; });
      if (item) item.done = !item.done;
    }
    save();
    render();
  });

  // Search: input filters, keydown Escape clears
  searchInput.addEventListener("input", function (e) {
    filterText = e.target.value.trim().toLowerCase();
    render();
  });
  searchInput.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      searchInput.value = "";
      filterText = "";
      render();
    }
  });

  render();
}