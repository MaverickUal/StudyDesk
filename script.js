const $ = selector => document.querySelector(selector);
const storageKey = "study-desk.tasks.v1";
let tasks = [];
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
  tasks = saved.filter(task => task && typeof task.title === "string" && typeof task.done === "boolean");
} catch {
  $("#status").textContent = "Saved tasks could not be loaded.";
}

$("#today").textContent = new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    $("#status").textContent = "";
  } catch {
    $("#status").textContent = "Browser storage is unavailable. Changes will last for this session.";
  }
  render();
}

function render() {
  const filter = $("select").value;
  const visible = tasks.filter(task => filter === "All tasks" || task.done === (filter === "Completed"));
  $("ul").replaceChildren();
  for (const task of visible) {
    const row = document.createElement("li");
    const label = document.createElement("label");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = task.done;
    check.onchange = () => { task.done = check.checked; save(); };
    const title = document.createElement("span");
    title.textContent = task.title;
    label.append(check, title);
    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", "Delete " + task.title);
    remove.onclick = () => { tasks = tasks.filter(item => item !== task); save(); };
    row.append(label, remove);
    $("ul").append(row);
  }
  $("#count").textContent = tasks.filter(task => task.done).length + " of " + tasks.length + " completed";
  $("#empty").hidden = visible.length > 0;
  $("#empty").textContent = tasks.length ? "No tasks match this filter." : "Your list is empty. Add your first task above.";
}

$("form").onsubmit = event => {
  event.preventDefault();
  const title = $("#title").value.trim();
  if (!title) {
    $("#title").setCustomValidity("Enter a task name.");
    $("#title").reportValidity();
    return;
  }
  tasks.unshift({ title, done: false });
  $("#title").value = "";
  $("select").value = "All tasks";
  save();
  $("#title").focus();
};
$("#title").oninput = () => $("#title").setCustomValidity("");
$("select").onchange = render;
render();
