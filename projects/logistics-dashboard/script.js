// Sample shipment data
let shipments = [
  {
    id: "SHP-101",
    customer: "ABC Traders",
    origin: "Delhi",
    destination: "Jaipur",
    date: "2026-12-26",
    status: "In Transit"
  },
  {
    id: "SHP-102",
    customer: "City Mart",
    origin: "Mumbai",
    destination: "Pune",
    date: "2026-12-25",
    status: "Delivered"
  },
  {
    id: "SHP-103",
    customer: "Fresh Foods",
    origin: "Ahmedabad",
    destination: "Delhi",
    date: "2026-12-28",
    status: "Pending"
  }
];

const shipmentForm = document.getElementById("shipmentForm");
const shipmentTable = document.getElementById("shipmentTable");
const searchInput = document.getElementById("searchInput");

// Display shipment records in the table
function displayShipments(list = shipments) {
  shipmentTable.innerHTML = "";

  list.forEach(function(shipment) {
    const row = document.createElement("tr");

    const statusClass = shipment.status.toLowerCase().replace(" ", "-");

    row.innerHTML = `
      <td>${shipment.id}</td>
      <td>${shipment.customer}</td>
      <td>${shipment.origin}</td>
      <td>${shipment.destination}</td>
      <td>${shipment.date}</td>
      <td><span class="status ${statusClass}">${shipment.status}</span></td>
      <td>
        <button class="action-button" onclick="changeStatus('${shipment.id}')">Update</button>
        <button class="action-button delete-button" onclick="deleteShipment('${shipment.id}')">Delete</button>
      </td>
    `;

    shipmentTable.appendChild(row);
  });

  document.getElementById("emptyMessage").hidden = list.length !== 0;
  updateSummary();
}

// Update the dashboard summary numbers
function updateSummary() {
  document.getElementById("totalCount").textContent = shipments.length;

  document.getElementById("transitCount").textContent =
    shipments.filter(item => item.status === "In Transit").length;

  document.getElementById("deliveredCount").textContent =
    shipments.filter(item => item.status === "Delivered").length;

  document.getElementById("pendingCount").textContent =
    shipments.filter(item => item.status === "Pending").length;
}

// Add a new shipment
shipmentForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const newShipment = {
    id: document.getElementById("shipmentId").value.trim(),
    customer: document.getElementById("customerName").value.trim(),
    origin: document.getElementById("origin").value.trim(),
    destination: document.getElementById("destination").value.trim(),
    date: document.getElementById("deliveryDate").value,
    status: document.getElementById("status").value
  };

  const idAlreadyExists = shipments.some(
    item => item.id.toLowerCase() === newShipment.id.toLowerCase()
  );

  if (idAlreadyExists) {
    alert("This shipment ID already exists.");
    return;
  }

  shipments.push(newShipment);
  displayShipments();
  shipmentForm.reset();
});

// Search shipments by ID or customer name
searchInput.addEventListener("input", function() {
  const searchText = searchInput.value.toLowerCase();

  const filteredShipments = shipments.filter(function(item) {
    return item.id.toLowerCase().includes(searchText) ||
      item.customer.toLowerCase().includes(searchText);
  });

  displayShipments(filteredShipments);
});

// Change shipment status
function changeStatus(shipmentId) {
  const shipment = shipments.find(item => item.id === shipmentId);

  if (shipment.status === "Pending") {
    shipment.status = "In Transit";
  } else if (shipment.status === "In Transit") {
    shipment.status = "Delivered";
  } else {
    shipment.status = "Pending";
  }

  displayShipments();
}

// Delete a shipment
function deleteShipment(shipmentId) {
  const confirmDelete = confirm("Are you sure you want to delete this shipment?");

  if (confirmDelete) {
    shipments = shipments.filter(item => item.id !== shipmentId);
    displayShipments();
  }
}

// Show initial data when the page loads
displayShipments();
