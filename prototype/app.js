(() => {
  const { rooms, recurringOccupancy, reservations } = window.PrototypeData;
  const searchForm = document.querySelector("#search-form");
  const dateInput = document.querySelector("#date");
  const startTimeInput = document.querySelector("#start-time");
  const endTimeInput = document.querySelector("#end-time");
  const groupSizeInput = document.querySelector("#group-size");
  const searchError = document.querySelector("#search-error");
  const resultsSection = document.querySelector("#results-section");
  const resultsSummary = document.querySelector("#results-summary");
  const roomResults = document.querySelector("#room-results");
  const emptyResults = document.querySelector("#empty-results");
  const reviewDetails = document.querySelector("#review-details");
  const reviewError = document.querySelector("#review-error");
  const confirmationDetails = document.querySelector("#confirmation-details");
  const reservationList = document.querySelector("#reservation-list");
  const noReservations = document.querySelector("#no-reservations");
  const reservationMessage = document.querySelector("#reservations-message");
  const calendarRoomSelect = document.querySelector("#calendar-room");
  const calendarDurationSelect = document.querySelector("#calendar-duration");
  const calendarGroupSizeInput = document.querySelector("#calendar-group-size");
  const calendarGrid = document.querySelector("#calendar-grid");
  const calendarWeekLabel = document.querySelector("#calendar-week-label");
  const lsfLink = document.querySelector("#lsf-link");
  const views = {
    search: document.querySelector("#search-view"),
    calendar: document.querySelector("#calendar-view"),
    reservations: document.querySelector("#reservations-view"),
  };
  const searchStages = {
    search: document.querySelector("#search-stage"),
    review: document.querySelector("#review-stage"),
    done: document.querySelector("#done-stage"),
  };

  let searchCriteria = null;
  let selectedRoom = null;
  let calendarWeekStart = startOfWeek(new Date());
  let reservationSequence = 1;

  function localDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function dateFromString(value) {
    return new Date(`${value}T12:00:00`);
  }

  function startOfWeek(date) {
    const monday = new Date(date);
    monday.setHours(12, 0, 0, 0);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    return monday;
  }

  function setDefaultDate() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.min = localDateString(new Date());
    dateInput.value = localDateString(tomorrow);
  }

  function formatDate(date) {
    return new Intl.DateTimeFormat("de-DE", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(typeof date === "string" ? dateFromString(date) : date);
  }

  function formatShortDate(date) {
    return new Intl.DateTimeFormat("de-DE", { weekday: "short", day: "numeric", month: "numeric" }).format(date);
  }

  function showView(name) {
    for (const [viewName, element] of Object.entries(views)) {
      element.hidden = viewName !== name;
    }

    document.querySelectorAll(".nav-button").forEach((button) => {
      const active = button.dataset.view === name;
      button.classList.toggle("is-current", active);
      if (active) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    });

    if (name === "calendar") {
      renderCalendar();
    } else if (name === "reservations") {
      renderReservations();
    }

    const heading = views[name].querySelector("h2");
    heading?.focus?.();
  }

  function showSearchStage(name) {
    for (const [stageName, element] of Object.entries(searchStages)) {
      element.hidden = stageName !== name;
    }

    const heading = searchStages[name].querySelector("h2");
    heading?.focus?.();
  }

  function readSearchCriteria() {
    const groupSize = Number(groupSizeInput.value);
    const criteria = {
      date: dateInput.value,
      startTime: startTimeInput.value,
      endTime: endTimeInput.value,
      groupSize,
    };

    if (!criteria.date || !criteria.startTime || !criteria.endTime || !Number.isInteger(groupSize) || groupSize < 1) {
      throw new Error("Bitte gib Datum, Zeitraum und eine Gruppengröße von mindestens einer Person an.");
    }
    if (criteria.date < localDateString(new Date())) {
      throw new Error("Das Datum muss heute oder in der Zukunft liegen.");
    }
    if (criteria.startTime >= criteria.endTime) {
      throw new Error("Die Endzeit muss nach der Beginnzeit liegen.");
    }

    return criteria;
  }

  function overlaps(startA, endA, startB, endB) {
    return startA < endB && startB < endA;
  }

  function addHours(time, hours) {
    const [hour, minute] = time.split(":").map(Number);
    const totalMinutes = hour * 60 + minute + hours * 60;
    if (totalMinutes > 20 * 60) {
      return null;
    }

    return `${String(Math.floor(totalMinutes / 60)).padStart(2, "0")}:${String(totalMinutes % 60).padStart(2, "0")}`;
  }

  function isPastSlot(date, time) {
    return new Date(`${localDateString(date)}T${time}:00`) < new Date();
  }

  function weekdayIndex(date) {
    return (date.getDay() + 6) % 7;
  }

  function getRoomOccupancy(roomId, date) {
    const weekday = weekdayIndex(date);
    const classEvents = recurringOccupancy
      .filter((event) => event.roomId === roomId && event.weekday === weekday)
      .map((event) => ({ ...event, type: "class" }));
    const reservationEvents = reservations
      .filter((reservation) => (
        reservation.roomId === roomId
        && reservation.date === localDateString(date)
        && reservation.status === "confirmed"
      ))
      .map((reservation) => ({
        ...reservation,
        label: reservation.isExample ? "Beispielreservierung (Demo)" : "Deine Reservierung (Demo)",
        type: "reservation",
      }));

    return [...classEvents, ...reservationEvents];
  }

  function isOccupied(roomId, criteria) {
    return getRoomOccupancy(roomId, dateFromString(criteria.date))
      .some((event) => overlaps(criteria.startTime, criteria.endTime, event.startTime, event.endTime));
  }

  function findAvailableRooms(criteria) {
    return rooms.filter((room) => (
      room.capacity >= criteria.groupSize
      && !isOccupied(room.id, criteria)
    ));
  }

  function createDetail(label, value) {
    const item = document.createElement("div");
    item.className = "detail-item";
    const term = document.createElement("dt");
    term.textContent = label;
    const description = document.createElement("dd");
    description.textContent = value;
    item.append(term, description);
    return item;
  }

  function renderDetails(container, room, criteria) {
    container.replaceChildren(
      createDetail("Raum", room.name),
      createDetail("Gebäude", room.building),
      createDetail("Datum", formatDate(criteria.date)),
      createDetail("Zeit", `${criteria.startTime}–${criteria.endTime}`),
      createDetail("Gruppe", `${criteria.groupSize} ${criteria.groupSize === 1 ? "Person" : "Personen"}`),
      createDetail("Angenommene Kapazität", `${room.capacity} Personen (Demo-Annahme)`),
    );
  }

  function renderRoom(room, criteria) {
    const card = document.createElement("article");
    card.className = "room-card";

    const description = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = room.name;
    const building = document.createElement("p");
    building.className = "room-location";
    building.textContent = room.building;
    const capacity = document.createElement("p");
    capacity.textContent = `Demo-Kapazität: ${room.capacity} Personen (Annahme)`;
    description.append(title, building, capacity);

    const actions = document.createElement("div");
    actions.className = "room-actions";

    const calendarButton = document.createElement("button");
    calendarButton.className = "button button-secondary";
    calendarButton.type = "button";
    calendarButton.textContent = "Belegung ansehen";
    calendarButton.addEventListener("click", () => {
      calendarRoomSelect.value = room.id;
      calendarWeekStart = startOfWeek(dateFromString(criteria.date));
      showView("calendar");
    });

    const reserveButton = document.createElement("button");
    reserveButton.className = "button button-primary";
    reserveButton.type = "button";
    reserveButton.textContent = "Demo-Raum reservieren";
    reserveButton.addEventListener("click", () => beginReservation(room, criteria));

    const sourceLink = document.createElement("a");
    sourceLink.className = "text-link room-source";
    sourceLink.href = room.lsfUrl;
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = "Im HTW-LSF ansehen";

    actions.append(calendarButton, reserveButton, sourceLink);
    card.append(description, actions);
    return card;
  }

  function beginReservation(room, criteria) {
    selectedRoom = room;
    searchCriteria = criteria;
    renderDetails(reviewDetails, room, criteria);
    reviewError.hidden = true;
    showView("search");
    showSearchStage("review");
  }

  function renderResults(criteria) {
    const availableRooms = findAvailableRooms(criteria);
    resultsSummary.textContent = `${formatDate(criteria.date)}, ${criteria.startTime}–${criteria.endTime} · ${criteria.groupSize} ${criteria.groupSize === 1 ? "Person" : "Personen"}`;
    roomResults.replaceChildren(...availableRooms.map((room) => renderRoom(room, criteria)));
    emptyResults.hidden = availableRooms.length > 0;
    resultsSection.hidden = false;
  }

  function renderCalendar() {
    const selectedRoom = rooms.find((room) => room.id === calendarRoomSelect.value) || rooms[0];
    if (!selectedRoom) {
      return;
    }

    calendarRoomSelect.value = selectedRoom.id;
    lsfLink.href = selectedRoom.lsfUrl;

    const weekDates = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(calendarWeekStart);
      date.setDate(date.getDate() + index);
      return date;
    });
    const lastDate = weekDates[weekDates.length - 1];
    calendarWeekLabel.textContent = `${formatShortDate(weekDates[0])} – ${formatShortDate(lastDate)}`;

    const head = document.createElement("thead");
    const headerRow = document.createElement("tr");
    const timeHeader = document.createElement("th");
    timeHeader.scope = "col";
    timeHeader.textContent = "Zeit";
    headerRow.append(timeHeader);
    weekDates.forEach((date) => {
      const header = document.createElement("th");
      header.scope = "col";
      header.textContent = formatShortDate(date);
      headerRow.append(header);
    });
    head.append(headerRow);

    const body = document.createElement("tbody");
    for (let hour = 8; hour < 20; hour += 1) {
      const row = document.createElement("tr");
      const time = document.createElement("th");
      time.scope = "row";
      time.textContent = `${String(hour).padStart(2, "0")}:00`;
      row.append(time);

      weekDates.forEach((date) => {
        const cell = document.createElement("td");
        const slotStart = `${String(hour).padStart(2, "0")}:00`;
        const slotEnd = `${String(hour + 1).padStart(2, "0")}:00`;
        const event = getRoomOccupancy(selectedRoom.id, date)
          .find((occupancy) => overlaps(slotStart, slotEnd, occupancy.startTime, occupancy.endTime));

        if (event) {
          cell.className = `calendar-cell is-occupied is-${event.type}`;
          cell.title = event.label;
          const label = document.createElement("span");
          label.className = "calendar-event-label";
          label.textContent = event.startTime >= slotStart && event.startTime < slotEnd
            ? event.label
            : "Belegt";
          cell.append(label);
        } else {
          const groupSize = Number(calendarGroupSizeInput.value);
          const duration = Number(calendarDurationSelect.value);
          const endTime = addHours(slotStart, duration);
          const criteria = {
            date: localDateString(date),
            startTime: slotStart,
            endTime,
            groupSize,
          };

          cell.className = "calendar-cell is-free";
          const freeLabel = document.createElement("span");
          freeLabel.textContent = "Frei";
          cell.append(freeLabel);

          if (endTime && groupSize > 0 && groupSize <= selectedRoom.capacity && !isPastSlot(date, slotStart) && !isOccupied(selectedRoom.id, criteria)) {
            const bookButton = document.createElement("button");
            bookButton.className = "calendar-book-button";
            bookButton.type = "button";
            bookButton.textContent = "Buchen";
            bookButton.setAttribute("aria-label", `Freien Zeitraum am ${formatDate(date)} von ${slotStart} bis ${endTime} buchen`);
            bookButton.addEventListener("click", () => beginReservation(selectedRoom, criteria));
            cell.append(bookButton);
          } else if (groupSize > selectedRoom.capacity) {
            freeLabel.textContent = "Kapazität zu klein";
          } else if (endTime && !isPastSlot(date, slotStart) && isOccupied(selectedRoom.id, criteria)) {
            freeLabel.textContent = "Dauer nicht frei";
          }
        }
        row.append(cell);
      });
      body.append(row);
    }

    calendarGrid.replaceChildren(head, body);
  }

  function renderReservations() {
    const sortedReservations = [...reservations].sort((a, b) => (
      `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`)
    ));
    reservationList.replaceChildren(...sortedReservations.map((reservation) => {
      const room = rooms.find((candidate) => candidate.id === reservation.roomId);
      const card = document.createElement("article");
      card.className = "room-card reservation-card";

      const details = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = room ? room.name : "Unbekannter Raum";
      const date = document.createElement("p");
      date.textContent = `${formatDate(reservation.date)}, ${reservation.startTime}–${reservation.endTime}`;
      const meta = document.createElement("p");
      meta.textContent = `${reservation.groupSize} ${reservation.groupSize === 1 ? "Person" : "Personen"} · ${reservation.isExample ? "Beispielreservierung" : "Deine Demo-Reservierung"}`;
      const status = document.createElement("span");
      status.className = `status-label ${reservation.status === "confirmed" ? "status-active" : "status-cancelled"}`;
      status.textContent = reservation.status === "confirmed" ? "Aktiv (Demo)" : "Storniert";
      details.append(title, date, meta, status);
      card.append(details);

      if (reservation.status === "confirmed") {
        const cancelButton = document.createElement("button");
        cancelButton.className = "button button-danger";
        cancelButton.type = "button";
        cancelButton.textContent = "Stornieren";
        cancelButton.addEventListener("click", () => {
          if (!window.confirm("Diese Demo-Reservierung stornieren?")) {
            return;
          }
          reservation.status = "cancelled";
          reservationMessage.textContent = "Die Demo-Reservierung wurde storniert. Der Zeitraum ist im Demo-Kalender wieder frei.";
          reservationMessage.hidden = false;
          renderReservations();
        });
        card.append(cancelButton);
      }
      return card;
    }));
    noReservations.hidden = sortedReservations.length > 0;
  }

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    searchError.hidden = true;

    let criteria;
    try {
      criteria = readSearchCriteria();
    } catch (error) {
      searchError.textContent = error.message;
      searchError.hidden = false;
      resultsSection.hidden = true;
      return;
    }

    searchCriteria = criteria;
    renderResults(criteria);
    document.querySelector("#results-title").focus();
  });

  document.querySelectorAll(".nav-button").forEach((button) => {
    button.addEventListener("click", () => showView(button.dataset.view));
  });

  document.querySelector("#back-to-results").addEventListener("click", () => {
    showSearchStage("search");
    document.querySelector("#results-title").focus();
  });

  document.querySelector("#confirm-reservation").addEventListener("click", () => {
    reviewError.hidden = true;
    if (!selectedRoom || !searchCriteria) {
      reviewError.textContent = "Bitte gehe zurück zur Suche und wähle zuerst einen freien Raum aus.";
      reviewError.hidden = false;
      return;
    }

    if (isOccupied(selectedRoom.id, searchCriteria)) {
      searchError.textContent = "Der Raum ist laut den Demodaten inzwischen belegt. Bitte suche erneut.";
      searchError.hidden = false;
      showSearchStage("search");
      renderResults(searchCriteria);
      document.querySelector("#results-title").focus();
      return;
    }

    reservations.push({
      id: `demo-reservation-${Date.now()}-${reservationSequence}`,
      roomId: selectedRoom.id,
      date: searchCriteria.date,
      startTime: searchCriteria.startTime,
      endTime: searchCriteria.endTime,
      groupSize: searchCriteria.groupSize,
      status: "confirmed",
      isExample: false,
    });
    reservationSequence += 1;
    renderDetails(confirmationDetails, selectedRoom, searchCriteria);
    showSearchStage("done");
  });

  document.querySelector("#new-search").addEventListener("click", () => {
    selectedRoom = null;
    resultsSection.hidden = true;
    searchError.hidden = true;
    searchForm.reset();
    setDefaultDate();
    startTimeInput.value = "10:00";
    endTimeInput.value = "12:00";
    groupSizeInput.value = "4";
    showSearchStage("search");
    document.querySelector("#search-title").focus();
  });

  calendarRoomSelect.replaceChildren(...rooms.map((room) => {
    const option = document.createElement("option");
    option.value = room.id;
    option.textContent = room.name;
    return option;
  }));
  calendarRoomSelect.value = rooms[0]?.id || "";
  calendarRoomSelect.addEventListener("change", renderCalendar);
  calendarDurationSelect.addEventListener("change", renderCalendar);
  calendarGroupSizeInput.addEventListener("input", renderCalendar);
  document.querySelector("#previous-week").addEventListener("click", () => {
    calendarWeekStart.setDate(calendarWeekStart.getDate() - 7);
    renderCalendar();
  });
  document.querySelector("#next-week").addEventListener("click", () => {
    calendarWeekStart.setDate(calendarWeekStart.getDate() + 7);
    renderCalendar();
  });

  setDefaultDate();
  renderReservations();
})();
