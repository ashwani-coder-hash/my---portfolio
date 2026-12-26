import { useEffect, useState } from "react";
import "./App.css";

function App() {
  // Get today's local date
  const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Load vehicles from LocalStorage
  const [vehicles, setVehicles] = useState(() => {
    const saved = localStorage.getItem("fueltrack_vehicles");
    return saved ? JSON.parse(saved) : [];
  });

  // Load fuel records from LocalStorage
  const [fuelRecords, setFuelRecords] = useState(() => {
    const saved = localStorage.getItem("fueltrack_records");
    return saved ? JSON.parse(saved) : [];
  });

  // Vehicle form states
  const [name, setName] = useState("");
  const [type, setType] = useState("Car");
  const [registration, setRegistration] = useState("");

  // Fuel form states
  const [vehicleId, setVehicleId] = useState("");
  const [date, setDate] = useState(getToday());
  const [odometer, setOdometer] = useState("");
  const [litres, setLitres] = useState("");
  const [price, setPrice] = useState("");
  const [station, setStation] = useState("");
  const [fullTank, setFullTank] = useState(false);

  // Lesson 7: Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [filterVehicle, setFilterVehicle] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  // Save vehicles
  useEffect(() => {
    localStorage.setItem(
      "fueltrack_vehicles",
      JSON.stringify(vehicles)
    );
  }, [vehicles]);

  // Save fuel records
  useEffect(() => {
    localStorage.setItem(
      "fueltrack_records",
      JSON.stringify(fuelRecords)
    );
  }, [fuelRecords]);

  // Add vehicle
  function handleAddVehicle(event) {
    event.preventDefault();

    const newVehicle = {
      id: crypto.randomUUID(),
      name: name.trim(),
      type,
      registration: registration.trim().toUpperCase(),
    };

    setVehicles((previous) => [...previous, newVehicle]);

    setName("");
    setType("Car");
    setRegistration("");
  }

  // Delete vehicle
  function handleDeleteVehicle(id) {
    const hasRecords = fuelRecords.some(
      (record) => record.vehicleId === id
    );

    if (hasRecords) {
      alert("Delete this vehicle's fuel records first.");
      return;
    }

    setVehicles((previous) =>
      previous.filter((vehicle) => vehicle.id !== id)
    );
  }

  // Calculate current fuel expense
  const totalExpense = Number(litres) * Number(price);

  // Add fuel record
  function handleAddFuel(event) {
    event.preventDefault();

    const selectedVehicle = vehicles.find(
      (vehicle) => vehicle.id === vehicleId
    );

    if (!selectedVehicle) {
      alert("Please select a vehicle.");
      return;
    }

    const newRecord = {
      id: crypto.randomUUID(),
      vehicleId,
      vehicleName: selectedVehicle.name,
      date,
      odometer: Number(odometer),
      litres: Number(litres),
      price: Number(price),
      total: Number(litres) * Number(price),
      station: station.trim(),
      fullTank,
    };

    setFuelRecords((previous) => [...previous, newRecord]);

    // Reset fuel form
    setVehicleId("");
    setDate(getToday());
    setOdometer("");
    setLitres("");
    setPrice("");
    setStation("");
    setFullTank(false);
  }

  // Delete fuel record
  function handleDeleteFuel(id) {
    setFuelRecords((previous) =>
      previous.filter((record) => record.id !== id)
    );
  }

  // Dashboard calculations
  const totalFuelExpense = fuelRecords.reduce(
    (sum, record) => sum + Number(record.total),
    0
  );

  const totalLitres = fuelRecords.reduce(
    (sum, record) => sum + Number(record.litres),
    0
  );

  const averagePrice =
    totalLitres > 0 ? totalFuelExpense / totalLitres : 0;

  // Lesson 5: Calculate mileage
  const mileageReports = vehicles.map((vehicle) => {
    const records = fuelRecords
      .filter((record) => record.vehicleId === vehicle.id)
      .sort((a, b) => a.odometer - b.odometer);

    let previousFullTank = null;
    let latestMileage = null;

    records.forEach((record) => {
      if (record.fullTank) {
        if (previousFullTank !== null) {
          const distance =
            record.odometer - previousFullTank.odometer;

          const fuelUsed = records
            .filter(
              (item) =>
                item.odometer > previousFullTank.odometer &&
                item.odometer <= record.odometer
            )
            .reduce((sum, item) => sum + Number(item.litres), 0);

          if (distance > 0 && fuelUsed > 0) {
            latestMileage = distance / fuelUsed;
          }
        }

        previousFullTank = record;
      }
    });

    return {
      ...vehicle,
      mileage: latestMileage,
    };
  });

  // Lesson 6: Monthly expense analytics
  const monthlyExpenses = fuelRecords.reduce((acc, record) => {
    const month = record.date.slice(0, 7);

    acc[month] =
      (acc[month] || 0) + Number(record.total);

    return acc;
  }, {});

  const monthlyData = Object.entries(monthlyExpenses)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6);

  const highestMonthlyExpense = Math.max(
    1,
    ...monthlyData.map((item) => item[1])
  );

  // Lesson 7: Search, filter and sort
  const filteredFuelRecords = fuelRecords
    .filter((record) => {
      const search = searchTerm.toLowerCase();

      return (
        record.vehicleName.toLowerCase().includes(search) ||
        record.station.toLowerCase().includes(search)
      );
    })
    .filter((record) => {
      if (filterVehicle === "all") {
        return true;
      }

      return record.vehicleId === filterVehicle;
    })
    .sort((a, b) => {
      if (sortOrder === "newest") {
        return b.date.localeCompare(a.date);
      }

      if (sortOrder === "oldest") {
        return a.date.localeCompare(b.date);
      }

      if (sortOrder === "highest") {
        return Number(b.total) - Number(a.total);
      }

      return Number(a.total) - Number(b.total);
    });

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">⛽ FuelTrack</h2>

        <nav>
          <a href="#dashboard">Dashboard</a>
          <a href="#vehicles">My Vehicles</a>
          <a href="#fuel">Fuel Records</a>
          <a href="#mileage">Mileage</a>
          <a href="#analytics">Analytics</a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content" id="dashboard">

        <header className="topbar">
          <h3>Dashboard</h3>
          <p>Welcome back!</p>
        </header>

        <section className="welcome">
          <h1>Fuel Overview</h1>
          <p>Manage your vehicles, fuel expenses and mileage.</p>
        </section>

        {/* Dashboard Cards */}
        <section className="stats">

          <div className="card">
            <h4>Total Fuel Expense</h4>
            <h2>₹{totalFuelExpense.toFixed(2)}</h2>
            <p>Your total fuel spending</p>
          </div>

          <div className="card">
            <h4>Total Fuel</h4>
            <h2>{totalLitres.toFixed(2)} L</h2>
            <p>Fuel purchased</p>
          </div>

          <div className="card">
            <h4>My Vehicles</h4>
            <h2>{vehicles.length}</h2>
            <p>Registered vehicles</p>
          </div>

          <div className="card">
            <h4>Average Price</h4>
            <h2>₹{averagePrice.toFixed(2)}/L</h2>
            <p>Average price per litre</p>
          </div>

        </section>

        {/* Vehicle Management */}
        <section className="vehicle-section" id="vehicles">

          <div className="section-heading">
            <div>
              <h2>My Vehicles</h2>
              <p>Manage your cars and bikes.</p>
            </div>

            <span className="vehicle-count">
              {vehicles.length} Vehicles
            </span>
          </div>

          <form className="vehicle-form" onSubmit={handleAddVehicle}>
            <h3>Add New Vehicle</h3>

            <div className="form-grid">

              <div className="form-group">
                <label>Vehicle Name</label>
                <input
                  type="text"
                  placeholder="Honda Amaze"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Vehicle Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="Car">Car</option>
                  <option value="Bike">Bike</option>
                </select>
              </div>

              <div className="form-group">
                <label>Registration Number</label>
                <input
                  type="text"
                  placeholder="RJ13AB1234"
                  value={registration}
                  onChange={(e) => setRegistration(e.target.value)}
                  required
                />
              </div>

            </div>

            <button type="submit" className="add-button">
              + Add Vehicle
            </button>
          </form>

          <div className="vehicle-list">

            {vehicles.length === 0 ? (
              <p className="empty-message">
                No vehicles added yet.
              </p>
            ) : (
              vehicles.map((vehicle) => (
                <div className="vehicle-card" key={vehicle.id}>

                  <div className="vehicle-icon">
                    {vehicle.type === "Car" ? "🚗" : "🏍️"}
                  </div>

                  <div className="vehicle-details">
                    <h3>{vehicle.name}</h3>
                    <p>{vehicle.type}</p>
                    <p>{vehicle.registration}</p>
                  </div>

                  <button
                    className="delete-button"
                    onClick={() => handleDeleteVehicle(vehicle.id)}
                  >
                    Delete
                  </button>

                </div>
              ))
            )}

          </div>
        </section>

        {/* Mileage Calculator */}
        <section className="mileage-section" id="mileage">

          <div className="section-heading">
            <div>
              <h2>Vehicle Mileage</h2>
              <p>Check your vehicle's fuel efficiency.</p>
            </div>
          </div>

          <div className="mileage-grid">

            {mileageReports.length === 0 ? (
              <p className="empty-message">
                Add a vehicle to calculate its mileage.
              </p>
            ) : (
              mileageReports.map((vehicle) => (
                <div className="mileage-card" key={vehicle.id}>

                  <div className="mileage-icon">
                    {vehicle.type === "Car" ? "🚗" : "🏍️"}
                  </div>

                  <h3>{vehicle.name}</h3>
                  <p>{vehicle.registration}</p>

                  <div className="mileage-value">
                    {vehicle.mileage !== null
                      ? `${vehicle.mileage.toFixed(2)} KM/L`
                      : "Not calculated yet"}
                  </div>

                  <span>Average Mileage</span>

                </div>
              ))
            )}

          </div>
        </section>

        {/* Monthly Analytics */}
        <section className="analytics-section" id="analytics">

          <div className="section-heading">
            <div>
              <h2>Monthly Analytics</h2>
              <p>Track your monthly fuel expenses.</p>
            </div>
          </div>

          <div className="chart-container">

            {monthlyData.length === 0 ? (
              <p className="empty-message">
                No expense data available yet.
              </p>
            ) : (
              monthlyData.map(([month, amount]) => (
                <div className="chart-row" key={month}>

                  <span>{month}</span>

                  <div className="chart-bar-bg">
                    <div
                      className="chart-bar"
                      style={{
                        width: `${
                          (amount / highestMonthlyExpense) * 100
                        }%`,
                      }}
                    ></div>
                  </div>

                  <strong>
                    ₹{amount.toFixed(2)}
                  </strong>

                </div>
              ))
            )}

          </div>
        </section>

        {/* Fuel Records */}
        <section className="fuel-section" id="fuel">

          <div className="section-heading">
            <div>
              <h2>Fuel Records</h2>
              <p>Record your daily petrol and diesel expenses.</p>
            </div>

            <span className="vehicle-count">
              {fuelRecords.length} Records
            </span>
          </div>

          {/* Add Fuel Form */}
          <form className="fuel-form" onSubmit={handleAddFuel}>

            <h3>Add Fuel Record</h3>

            {vehicles.length === 0 ? (
              <p className="empty-message">
                Please add a vehicle before recording fuel.
              </p>
            ) : (
              <>
                <div className="form-grid">

                  <div className="form-group">
                    <label>Select Vehicle</label>

                    <select
                      value={vehicleId}
                      onChange={(e) => setVehicleId(e.target.value)}
                      required
                    >
                      <option value="">Choose Vehicle</option>

                      {vehicles.map((vehicle) => (
                        <option key={vehicle.id} value={vehicle.id}>
                          {vehicle.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Fuel Date</label>

                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Odometer Reading (KM)</label>

                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="25000"
                      value={odometer}
                      onChange={(e) => setOdometer(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Fuel Quantity (Litres)</label>

                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="30"
                      value={litres}
                      onChange={(e) => setLitres(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Price Per Litre (₹)</label>

                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="100"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Petrol Pump / Station</label>

                    <input
                      type="text"
                      placeholder="Indian Oil"
                      value={station}
                      onChange={(e) => setStation(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group checkbox-group">
                    <label>
                      <input
                        type="checkbox"
                        checked={fullTank}
                        onChange={(e) => setFullTank(e.target.checked)}
                      />
                      Full Tank Filled
                    </label>
                  </div>

                </div>

                <div className="expense-preview">
                  <span>Total Fuel Expense</span>
                  <strong>₹{totalExpense.toFixed(2)}</strong>
                </div>

                <button type="submit" className="add-button">
                  + Save Fuel Record
                </button>
              </>
            )}

          </form>

          {/* Fuel History */}
          <div className="history-section">

            <h3>Fuel History</h3>

            {/* Search and Filters */}
            <div className="filter-container">

              <input
                type="text"
                placeholder="Search vehicle or petrol pump..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <select
                value={filterVehicle}
                onChange={(e) => setFilterVehicle(e.target.value)}
              >
                <option value="all">All Vehicles</option>

                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.name}
                  </option>
                ))}
              </select>

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Expense</option>
                <option value="lowest">Lowest Expense</option>
              </select>

            </div>

            {filteredFuelRecords.length === 0 ? (
              <p className="empty-message">
                {fuelRecords.length === 0
                  ? "No fuel records available yet."
                  : "No matching fuel records found."}
              </p>
            ) : (
              <div className="table-wrapper">

                <table className="fuel-table">

                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Vehicle</th>
                      <th>Odometer</th>
                      <th>Litres</th>
                      <th>Price/L</th>
                      <th>Total</th>
                      <th>Station</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredFuelRecords.map((record) => (
                      <tr key={record.id}>

                        <td>{record.date}</td>
                        <td>{record.vehicleName}</td>
                        <td>{record.odometer} KM</td>
                        <td>{record.litres} L</td>
                        <td>₹{record.price}</td>
                        <td>₹{Number(record.total).toFixed(2)}</td>
                        <td>{record.station}</td>

                        <td>
                          <button
                            className="delete-button"
                            onClick={() => handleDeleteFuel(record.id)}
                          >
                            Delete
                          </button>
                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>
              </div>
            )}

          </div>

        </section>

        <footer className="footer">
          <p>FuelTrack © 2026 | Personal Fuel Management System</p>
        </footer>

      </main>
    </div>
  );
}

export default App;