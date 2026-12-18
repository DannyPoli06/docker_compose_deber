// Conecta el formulario y la tabla con la API REST del backend

const API_URL = "http://localhost:8080/api/contact_requests";

const form = document.getElementById("contact-form");
const idInput = document.getElementById("contact-id");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const tbody = document.getElementById("contacts-body");
const statusDiv = document.getElementById("status");

function setStatus(msg, isError = false) {
  statusDiv.textContent = msg;
  statusDiv.style.color = isError ? "#f87171" : "#4ade80";
}

function resetForm() {
  idInput.value = "";
  form.reset();
  submitBtn.textContent = "Agregar";
  cancelBtn.style.display = "none";
}

function startEdit(item) {
  idInput.value = item.id;
  nameInput.value = item.name;
  emailInput.value = item.email;
  submitBtn.textContent = "Guardar cambios";
  cancelBtn.style.display = "inline-block";
  nameInput.focus();
}

// 1. LEER (GET)
async function loadContacts() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("No se pudo obtener la lista");
    const data = await res.json();

    tbody.innerHTML = "";

    if (data.length === 0) {
      const emptyTr = document.createElement("tr");
      const emptyTd = document.createElement("td");
      emptyTd.colSpan = 4;
      emptyTd.textContent = "No hay solicitudes registradas aún.";
      emptyTd.style.color = "#a1a1aa";
      emptyTd.style.textAlign = "center";
      emptyTr.appendChild(emptyTd);
      tbody.appendChild(emptyTr);
      return;
    }

    data.forEach((item) => {
      const tr = document.createElement("tr");

      const tdId = document.createElement("td");
      tdId.textContent = item.id;

      const tdName = document.createElement("td");
      tdName.textContent = item.name;

      const tdEmail = document.createElement("td");
      tdEmail.textContent = item.email;

      const tdActions = document.createElement("td");

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "edit-btn";
      editBtn.textContent = "Editar";
      editBtn.addEventListener("click", () => startEdit(item));

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "delete-btn";
      deleteBtn.textContent = "Eliminar";
      deleteBtn.addEventListener("click", () => deleteContact(item.id));

      tdActions.appendChild(editBtn);
      tdActions.appendChild(deleteBtn);

      tr.appendChild(tdId);
      tr.appendChild(tdName);
      tr.appendChild(tdEmail);
      tr.appendChild(tdActions);

      tbody.appendChild(tr);
    });
  } catch (err) {
    setStatus("Error cargando datos: " + err.message, true);
  }
}

// 2. CREAR (POST) o ACTUALIZAR (PUT)
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = idInput.value;
  const payload = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
  };

  try {
    const url = id ? `${API_URL}/${id}` : API_URL;
    const method = id ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error("Error al guardar el registro");

    setStatus(id ? "Registro actualizado" : "Registro creado");
    resetForm();
    loadContacts();
  } catch (err) {
    setStatus(err.message, true);
  }
});

cancelBtn.addEventListener("click", resetForm);

// 3. ELIMINAR (DELETE)
async function deleteContact(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) throw new Error("Error al eliminar");
    setStatus("Registro eliminado");
    if (idInput.value === String(id)) {
      resetForm();
    }
    loadContacts();
  } catch (err) {
    setStatus(err.message, true);
  }
}

// Cargar datos al abrir la página
loadContacts();
