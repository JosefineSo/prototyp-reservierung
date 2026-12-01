(() => {
  function dateOffset(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  const rooms = [
    { id: "4145", name: "WH Gebäude A 418 • Projektarbeitsraum (Mehrzweckunterrichtsraum)", building: "Campus Wilhelminenhof · Gebäude A", capacity: 8 },
    { id: "4126", name: "WH Gebäude A 502 • Studentenarbeitsraum (Mehrzweckunterrichtsraum)", building: "Campus Wilhelminenhof · Gebäude A", capacity: 8 },
    { id: "4127", name: "WH Gebäude A 503 • Studio Projektarbeitsraum (Mehrzweckunterrichtsraum)", building: "Campus Wilhelminenhof · Gebäude A", capacity: 8 },
    { id: "4093", name: "WH Gebäude A 504 • Projektraum (Mehrzweckunterrichtsraum)", building: "Campus Wilhelminenhof · Gebäude A", capacity: 8 },
    { id: "4128", name: "WH Gebäude A 505 • Projektarbeitsraum (Mehrzweckunterrichtsraum)", building: "Campus Wilhelminenhof · Gebäude A", capacity: 6 },
    { id: "4152", name: "WH Gebäude A 522 • Projektarbeitsraum (Mehrzweckunterrichtsraum)", building: "Campus Wilhelminenhof · Gebäude A", capacity: 6 },
    { id: "4613", name: "WH Gebäude C 454 • Studierendenlernraum (Mehrzweckunterrichtsraum)", building: "Campus Wilhelminenhof · Gebäude C", capacity: 10 },
    { id: "6998", name: "WH Gebäude C 517 • Studierendenlernraum (Mehrzweckunterrichtsraum)", building: "Campus Wilhelminenhof · Gebäude C", capacity: 10 },
    { id: "5002", name: "WH Gebäude C 521 • Besprechungsraum (Besprechungsraum)", building: "Campus Wilhelminenhof · Gebäude C", capacity: 8 },
  ].map((room) => ({
    ...room,
    capacityIsAssumed: true,
    lsfUrl: `https://lsf.htw-berlin.de/qisserver/rds?state=wplan&raum.rgid=${room.id}&act=Raum&pool=Raum&show=plan&P.subc=plan`,
  }));

  window.PrototypeData = {
    rooms,
    recurringOccupancy: [
      { roomId: "4145", weekday: 0, startTime: "10:00", endTime: "12:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "4145", weekday: 2, startTime: "14:00", endTime: "16:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "4126", weekday: 1, startTime: "09:00", endTime: "11:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "4126", weekday: 3, startTime: "13:00", endTime: "15:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "4127", weekday: 2, startTime: "09:00", endTime: "11:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "4127", weekday: 4, startTime: "10:00", endTime: "12:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "4093", weekday: 0, startTime: "13:00", endTime: "15:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "4093", weekday: 3, startTime: "10:00", endTime: "12:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "4128", weekday: 1, startTime: "14:00", endTime: "16:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "4128", weekday: 4, startTime: "13:00", endTime: "15:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "4152", weekday: 2, startTime: "11:00", endTime: "13:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "4152", weekday: 3, startTime: "09:00", endTime: "11:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "4613", weekday: 0, startTime: "09:00", endTime: "11:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "4613", weekday: 2, startTime: "10:00", endTime: "12:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "6998", weekday: 1, startTime: "10:00", endTime: "12:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "6998", weekday: 4, startTime: "09:00", endTime: "11:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "5002", weekday: 1, startTime: "12:00", endTime: "14:00", label: "Lehrveranstaltung (Demo)" },
      { roomId: "5002", weekday: 3, startTime: "15:00", endTime: "17:00", label: "Lehrveranstaltung (Demo)" },
    ],
    reservations: [
      {
        id: "demo-reservation-1",
        roomId: "4145",
        date: dateOffset(1),
        startTime: "16:00",
        endTime: "17:00",
        groupSize: 4,
        status: "confirmed",
        isExample: true,
      },
    ],
  };
})();
