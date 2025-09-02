// API Base URL
const baseUrl = "http://localhost:8090/api";

window.onload = function () {
    populateTheaterDropdown();
    const today = new Date();
    console.log("Raw today:", today);
    today.setHours(0, 0, 0, 0);  // Normalize time

    const maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + 5);

    const minDateStr = formatDateToLocalYYYYMMDD(today);
    const maxDateStr = formatDateToLocalYYYYMMDD(maxDate);

    console.log("Min Date Set:", minDateStr);
    console.log("Max Date Set:", maxDateStr);

    document.getElementById("selectedDate").min = minDateStr;
    document.getElementById("selectedDate").max = maxDateStr;
};

function formatDateToLocalYYYYMMDD(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// Fetch theaters from backend and populate dropdown
function populateTheaterDropdown(){
    fetch(`${baseUrl}/theaters/all`)
    .then(res => res.json())
    .then(theaters => {
        const select = document.getElementById("theaterSelect");
        theaters.forEach(theater => {
            const option = document.createElement("option");
            option.value = theater.id;
            option.text = theater.name;
            select.appendChild(option);
        });
    })
    .catch(err => console.error("Error fetching theaters:", err));
}


// Fetch movie details by name
function fetchMovieDetails() {
    const movieName = document.getElementById("movieName").value;

    if (!movieName) {
        alert("Please search for a movie!");
        return;
    }

    // Call API to get movie details
    fetch(`${baseUrl}/movies/search?movieName=${movieName}`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Movie not found!");
            }
            return response.json();
        })
        .then(movie => {
            document.getElementById("movieTitle").innerText = movie.title;
            document.getElementById("movieOverview").innerText = movie.overview;

            if (movie.posterPath) {
                const posterElement = document.getElementById("moviePoster");
                posterElement.src = movie.posterPath;
                posterElement.classList.remove("hidden");
            } else {
                document.getElementById("moviePoster").classList.add("hidden");
            }
            
            document.getElementById("movieDetails").classList.remove("hidden");
            document.getElementById("proceedButton").classList.remove("hidden"); // Show "Proceed" button
            console.log("Proceed to Seat Selection button is now visible.");
        })
        .catch(error => {
            alert(error.message);
            document.getElementById("movieDetails").classList.add("hidden");
            document.getElementById("seatSelectionSection").classList.add("hidden");
        });
}

// Book a movie by name
function bookMovie() {
    const movieName = document.getElementById("movieName").value;
    const numOfSeats = document.getElementById("numOfSeats").value;
    const userName = document.getElementById("userName").value;
    const date = document.getElementById("selectedDate").value;
    const timeSlot = document.getElementById("timeSlot").value;

    if (!userName || numOfSeats <= 0 || !movieName) {
        document.getElementById("bookingResult").innerHTML = "<p>Please enter valid details!</p>";
        return;
    }

    const bookingData = {
        movieName: movieName,
        numOfSeats: parseInt(numOfSeats, 10),
        userName: userName,
        bookingDate: date,
        bookingTime: timeSlot
    };

    // Call API to create booking
    fetch(`${baseUrl}/bookings/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData)
    })
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to create booking!");
            }
            return response.json();
        })
        .then(booking => {
            document.getElementById("bookingResult").innerHTML = `
               <p><strong>Booking Successful!</strong></p>
               <p><strong>Booking ID:</strong> ${booking.bookingId}</p>
               <p><strong>Movie:</strong> ${booking.movieName}</p>
               <p><strong>Seats:</strong> ${booking.numOfSeats}</p>
               <p><strong>User:</strong> ${booking.userName}</p>
               <p><strong>Date:</strong> ${booking.bookingDate}</p>
               <p><strong>Time:</strong> ${booking.bookingTime}</p>
            `;
            document.getElementById("bookingResult").classList.remove("hidden");
        })
        .catch(error => {
            document.getElementById("bookingResult").innerHTML = `<p>Error: ${error.message}</p>`;
        });
}

// Fetch Booking History
function fetchBookingHistory() {
    fetch(`${baseUrl}/bookings/all`)
        .then(response => {
            if (!response.ok) throw new Error("Could not fetch booking history.");
            return response.json();
        })
        .then(bookings => {
            let historyHtml = "<h3>Booking History</h3>";
            if (bookings.length === 0) {
                historyHtml += "<p>No bookings found.</p>";
            } else {
                bookings.forEach(booking => {
                    historyHtml += `
                        <div class="booking-item">
                            <strong>Booking ID:</strong> ${booking.bookingId} <br>
                            <strong>Movie:</strong> ${booking.movieName} <br>
                            <strong>Seats:</strong> ${booking.numOfSeats} <br>
                            <strong>User:</strong> ${booking.userName} <br>
                            <strong>Date:</strong> ${booking.bookingDate}<br>
                            <strong>Time:</strong> ${booking.bookingTime}<br>
                            <strong>TheaterId:</strong> ${booking.theater_id}<br>
                            <strong>Total Price:</strong> ₹${booking.total_price} <br>
                            <button onclick="cancelBooking(${booking.bookingId})">Cancel</button>
                            
                        </div>
                        <hr>
                    `;
                });
            }
            document.getElementById("bookingHistory").innerHTML = historyHtml;
        })
        .catch(error => {
            alert(error.message);
        });
}


// Cancel Booking
function cancelBooking(bookingId) {
    fetch(`${baseUrl}/bookings/cancel/${bookingId}`, {
        method: "DELETE"
    })
        .then(response => {
            if (!response.ok) throw new Error("Booking not found!");
            return response.text();
        })
        .then(message => {
            alert(message);
            fetchBookingHistory(); // Refresh booking history after canceling
            generateSeats(); // Refresh seat selection UI
        })
        .catch(error => {
            alert(error.message);
        });
}

function checkShowAvailability(){
    const movieName = document.getElementById("movieName").value;
    const theaterId = document.getElementById("theaterSelect").value;
    const date = document.getElementById("selectedDate").value;
    const timeSlot = document.getElementById("timeSlot").value;

    if (!movieName || !theaterId || !date || !timeSlot) {
        alert("Please select theater, date, and time slot!");
        return;
    }

    fetch(`${baseUrl}/shows/check?movieName=${movieName}&theaterId=${theaterId}&date=${date}&time=${encodeURIComponent(timeSlot)}`)
    .then(response => {
        if (!response.ok) {
            return response.text().then(error=>{throw new Error(error)});
        }
        return response.text();
    })
    .then(message => {
         // Show seat section and generate seats
         document.getElementById("ShowMessage").innerHTML = `<p style="color:green;"><strong>Show available</strong></p>`;
         document.getElementById("seatContainer").classList.remove("hidden");
         generateSeats();          // Calls updated generateSeats() method
    })
    .catch(error => {
        alert(error.message);
        document.getElementById("ShowMessage").innerHTML = `<p style="color:red;"><strong>No shows available</strong></p>`;
    });
}


// Show seat selection section when clicking "Proceed to Seat Selection"
function showSeatSelection() {
    const userName = document.getElementById("userName").value.trim();
    if (!userName) {
        alert("Please enter your name before selecting seats!");
        return;
    }
    checkShowAvailability();
}

//Seating plan
let selectedSeats = [];
const totalSeats = 40; // Example: 8x5 grid

function generateSeats() {
    console.log("Generating seats...");
    const movieName = document.getElementById("movieName").value;
    const theaterId = document.getElementById("theaterSelect").value;
    const date = document.getElementById("selectedDate").value;
    const timeSlot = document.getElementById("timeSlot").value;

    if (!movieName || !theaterId || !date || !timeSlot) {
        alert("Please select theater, date, and time slot!");
        return;
    }

    fetch(`${baseUrl}/bookings/booked-seats?movieName=${movieName}&theaterId=${theaterId}&date=${date}&time=${encodeURIComponent(timeSlot)}`)

    .then(response => response.json())
    .then(bookedSeats => {
        const seatContainer = document.getElementById("seatContainer");
        seatContainer.innerHTML = ""; // Clear previous seats

            for (let i = 1; i <= totalSeats; i++) {
                const seat = document.createElement("div");
                seat.classList.add("seat");
                seat.innerText = i;

                if (bookedSeats.includes(i)) {
                    seat.classList.add("occupied"); // Mark as occupied
                } else {
                    seat.addEventListener("click", () => toggleSeatSelection(seat, i));
                }
                
                seatContainer.appendChild(seat);
            }
            console.log("Seats generated successfully.");
        })
        .catch(error => console.error("Error loading booked seats:", error));

        updateTotalPriceDisplay();

}


function toggleSeatSelection(seat, seatNumber) {
    if (seat.classList.contains("occupied")) return;

    if (selectedSeats.includes(seatNumber)) {
        selectedSeats = selectedSeats.filter(num => num !== seatNumber);
        seat.classList.remove("selected");
    } else {
        selectedSeats.push(seatNumber);
        seat.classList.add("selected");
    }

    document.getElementById("selectedSeats").innerText = selectedSeats.length;
    updateTotalPriceDisplay();
}

function updateTotalPriceDisplay() {
    const pricePerSeat = 200;
    const totalPrice = selectedSeats.length * pricePerSeat;
    document.getElementById("totalPrice").innerText = totalPrice;
    updateGrandTotalDisplay();
}

function confirmBooking() {
    console.log("Confirm booking called");

    const user = firebase.auth().currentUser;
    if (!user) {
        console.log("User not logged in.Opening Modal");
        alert("Please log in to book tickets.");
        showAuthForm();
        return;
    }
    console.log("User is logged in:", user.email);

    if (selectedSeats.length === 0) {
        alert("Please select at least one seat!");
        return;
    }

    const userName = document.getElementById("userName").value.trim();
    const movieName = document.getElementById("movieName").value;
    const date = document.getElementById("selectedDate").value;
    const timeSlot = document.getElementById("timeSlot").value;
    const theaterId = document.getElementById("theaterSelect").value;

    if (!movieName || !date || !timeSlot || !theaterId || selectedSeats.length === 0) {
        alert("Please fill all fields and select seats!");
        return;
    }
    
    const userEmail = firebase.auth().currentUser.email;

    const pricePerSeat = 200;
    const totalPrice = selectedSeats.length * pricePerSeat;
    const grandTotal = totalPrice + snackTotal;

    const proceed = confirm(`You selected ${selectedSeats.length} seat(s).\nTotal Seat Price: ₹${totalPrice}\nGrand Total with snacks: ₹${grandTotal}\nProceed with booking?`);
    if (!proceed) return;

    const bookingData = {
        movieName: movieName,
        numOfSeats: selectedSeats.length,
        userName: userName,
        selectedSeats: selectedSeats,      
        bookingDate:date,
        bookingTime: timeSlot,
        theater_id: theaterId,
        email: userEmail,
        total_price : totalPrice
    
    };


    fetch(`${baseUrl}/bookings/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error("Failed to create booking!");
        }
        return response.json();
    })
    .then(booking => {
        alert(`Booking Successful! Seats: ${selectedSeats.join(", ")}`);
        showBookingToast(`Booking Confirmed for ${booking.movieName}!`);
        
        selectedSeats = []; // Reset seat selection
        document.getElementById("selectedSeats").innerText = "None";
        fetchBookingHistory(); // Refresh booking history
        generateSeats();
    })
    .catch(error => {
        alert(error.message);
    });
}

//SNACKS
function showSnackSection(){
    document.getElementById("snackSection").style.display = "block";
    updateSnackTotal();

    const checkboxes = document.querySelectorAll("#snackSection input[type='checkbox']");
    checkboxes.forEach(checkbox => {
        checkbox.removeEventListener("change", updateSnackTotal);
        checkbox.addEventListener("change", updateSnackTotal);
    });

}

function updateSnackTotal() {
    const checkboxes = document.querySelectorAll("#snackSection input[type='checkbox']");
    snackTotal = 0;

    checkboxes.forEach(checkbox => {
        if (checkbox.checked) {
            snackTotal += parseInt(checkbox.getAttribute("data-price"));
        }
    });

    document.getElementById("snackTotal").innerText = snackTotal;
    updateGrandTotalDisplay();
}

function hideSnackSection(){
    document.getElementById("snackSection").style.display = "none";
}

//global variables
let selectedSnacks = [];
let snackTotal = 0;

function confirmSnacks(){
    const checkboxes = document.querySelectorAll("#snackSection input[type='checkbox']");
    selectedSnacks = [];
    snackTotal = 0;

    checkboxes.forEach(checkbox => {
        if (checkbox.checked) {
            selectedSnacks.push(checkbox.value);
            snackTotal += parseInt(checkbox.getAttribute("data-price"));
        }
    });
    document.getElementById("snackTotal").innerText = snackTotal;
    hideSnackSection();
    updateGrandTotalDisplay();
    showSnackToast(selectedSnacks, snackTotal);

}

function updateGrandTotalDisplay(){
    const seatPrice = selectedSeats.length * 200;
    const grand = seatPrice + snackTotal;
    document.getElementById("grandTotal").innerText = grand;
}

function showSnackToast(snacks, total) {
    const toast = document.getElementById("snackToast");
    toast.innerText = `Snacks: ${snacks.join(", ")} | ₹${total}`;
    toast.style.display = "block";

    // Auto-hide after 5 seconds
    setTimeout(() => {
        toast.style.display = "none";
    }, 5000);
}

function showBookingToast(message) {
    const toast = document.getElementById("bookingToast");
    toast.innerText = message;
    toast.style.display = "block";

    setTimeout(() => {
        toast.style.display = "none";
    }, 5000);
}

//payment
async function initiatePayment(){
    try{

        const userName = document.getElementById("userName").value.trim();
        const userEmail = document.getElementById("userDisplay").innerText;

        const amountText = document.getElementById("grandTotal").innerText; 
        const amount = parseInt(amountText.trim());

           if (isNaN(amount) || amount <= 0) {
            alert("Invalid amount. Please select seats and snacks.");
            return;
        }
    const response = await fetch(`${baseUrl}/payment/create-order?amount=${amount}`, { 
        method: "POST" });
    const orderData = await response.json();

    const options = {
            key: "rzp_test_tG7EDK8bQVaN3B",
            amount: orderData.amount,
            currency: orderData.currency,
            order_id: orderData.id,
            handler: function (response) {
                alert("Payment successful. Payment ID: " + response.razorpay_payment_id);
            },
            prefill: {
                name: userName,
                email: userEmail,
                contact: "9876543210"
            },
            theme: {
                color: "#3399cc"
            }
    }
    const rzp = new Razorpay(options);
    rzp.open();
    } catch(error){
        console.error("Error initiating payment:", error);
        alert("Payment initiation failed. Please try again.");
    }
}










    //const grandTotalElement = document.getElementById("grandTotal");
        
        // Check if the element exists
        // if (!grandTotalElement) {
        //     console.error("Element with id 'grandTotal' not found.");
        //     alert("Error: Total amount not calculated. Please try again.");
        //     return;
        // }

        // Get the amount value from the <span>
        //const amount = grandTotalElement.textContent.trim();

          // Validate the amount
        // if (!amount || isNaN(amount) || amount <= 0) {
        //     alert("Please select seats and snacks before proceeding.");
        //     return;
        // }