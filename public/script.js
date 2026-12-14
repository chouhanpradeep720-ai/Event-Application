const grid = document.getElementById("event-grid");
const modal = document.getElementById("booking-modal");
const form = document.getElementById("booking-form");
const message = document.getElementById("form-message");
let allEvents = [];
let activeCategory = "All";
let searchTerm = "";

const money = value => Number(value) === 0 ? "Free" : `₹${Number(value).toLocaleString("en-IN")}`;
const dateLabel = value => new Date(value).toLocaleDateString("en-IN", {
  day: "2-digit", month: "short", year: "numeric"
}).toUpperCase();
const dateTime = value => new Date(value).toLocaleString("en-IN", {
  day: "numeric", month: "short", hour: "numeric", minute: "2-digit"
});

function renderEvents(category = activeCategory) {
  activeCategory = category;
  const normalizedSearch = searchTerm.toLowerCase();
  const categoryEvents = category === "All" ? allEvents : allEvents.filter(e => e.category === category);
  const events = categoryEvents.filter(e =>
    [e.title, e.description, e.location, e.category].some(value => String(value).toLowerCase().includes(normalizedSearch))
  );
  const count = document.getElementById("event-count");
  if (count) count.textContent = `Showing ${events.length} of ${allEvents.length} experiences`;
  if (!events.length) {
    grid.innerHTML = '<div class="empty">No matching experiences found. Try another search or category.</div>';
    return;
  }
  grid.innerHTML = events.map(event => `
    <article class="event-card">
      <div class="event-photo" style="background-image:url('${escapeHtml(event.image_url || "")}')">
        <span class="category-tag">${escapeHtml(event.category)}</span>
      </div>
      <div class="event-content">
        <div class="event-date">${dateLabel(event.event_date)}</div>
        <h3>${escapeHtml(event.title)}</h3>
        <p class="event-description">${escapeHtml(event.description)}</p>
        <div class="event-meta"><span>⌖ ${escapeHtml(event.location)}</span><span>${event.available_seats} seats left</span></div>
        <div class="event-bottom">
          <div class="price">${money(event.price)} <small>/ person</small></div>
          <button class="book-btn" data-book="${event.id}" ${event.available_seats < 1 ? "disabled" : ""}>
            ${event.available_seats < 1 ? "SOLD OUT" : "BOOK SEATS →"}
          </button>
        </div>
      </div>
    </article>`).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

async function loadEvents() {
  try {
    const response = await fetch("/api/events");
    if (!response.ok) throw new Error("Could not load events");
    allEvents = await response.json();
    renderEvents();
  } catch (_error) {
    grid.innerHTML = '<div class="empty">We could not load events. Please refresh in a moment.</div>';
  }
}

function openBooking(eventId) {
  const event = allEvents.find(item => item.id === Number(eventId));
  if (!event) return;
  document.getElementById("event-id").value = event.id;
  document.getElementById("modal-event").textContent =
    `${event.title} · ${dateTime(event.event_date)} · ${event.available_seats} seats available`;
  document.getElementById("seats").max = Math.min(10, event.available_seats);
  document.getElementById("seats").value = "1";
  message.textContent = "";
  message.className = "form-message";
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeBooking() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

grid.addEventListener("click", event => {
  const button = event.target.closest("[data-book]");
  if (button) openBooking(button.dataset.book);
});

document.getElementById("filters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  renderEvents(button.dataset.category);
});

document.getElementById("event-search").addEventListener("input", event => {
  searchTerm = event.target.value.trim();
  renderEvents();
});

document.getElementById("close-modal").addEventListener("click", closeBooking);
modal.addEventListener("click", event => { if (event.target === modal) closeBooking(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeBooking(); });

form.addEventListener("submit", async event => {
  event.preventDefault();
  const submit = form.querySelector("button[type=submit]");
  submit.disabled = true;
  message.textContent = "Confirming your booking…";
  message.className = "form-message";
  const payload = {
    eventId: Number(document.getElementById("event-id").value),
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    seats: Number(document.getElementById("seats").value)
  };

  try {
    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Booking failed.");
    message.textContent = `✓ ${result.message} Booking reference #${result.booking.id}.`;
    message.className = "form-message success";
    await loadEvents();
    setTimeout(closeBooking, 2200);
    form.reset();
  } catch (error) {
    message.textContent = error.message;
    message.className = "form-message error";
  } finally {
    submit.disabled = false;
  }
});

loadEvents();
