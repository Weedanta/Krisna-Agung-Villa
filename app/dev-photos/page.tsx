// TEMPORARY: photo contact sheet used while choosing seed images. Delete before shipping.
const IDS = [
  "1582268611958-ebfd161ef9cf", "1540541338287-41700207dee6", "1571003123894-1f0594d2b5d9", "1613490493576-7fde63acd811",
  "1600596542815-ffad4c1539a9", "1600585154340-be6161a56a0c", "1566073771259-6a8506099945", "1520250497591-112f2f40a3f4",
  "1537996194471-e657df975ab4", "1555400038-63f5ba517a47", "1518548419970-58e3b4079ab2", "1573790387438-4da905039392",
  "1602002418082-a4443e081dd1", "1584132967334-10e028bd69f7", "1600607687939-ce8a6c25118c", "1600566753190-17f0baa2a6c3",
  "1600210492486-724fe5c67fb0", "1560448204-e02f11c3d0e2", "1505693416388-ac5ce068fe85", "1564013799919-ab600027ffc6",
  "1512917774080-9991f1c4c750", "1544161515-4ab6ce6db874", "1537640538966-79f369143f8f", "1559827260-dc66d52bef19",
  "1604999333679-b86d54738315", "1615880484746-a134be9a6ecf", "1580587771525-78b9dba3b914", "1572120360610-d971b9d7767c",
  "1554995207-c18c203602cb", "1507652313519-d4e9174996dd",
];

export default function DevPhotos() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 2, font: "12px sans-serif" }}>
      {IDS.map((id, i) => (
        <div key={id}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://images.unsplash.com/photo-${id}?w=300&h=200&fit=crop&q=50`} alt="" style={{ width: "100%", display: "block" }} />
          <b>{i}</b>
        </div>
      ))}
    </div>
  );
}
