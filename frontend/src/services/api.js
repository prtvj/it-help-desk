import axios from "axios";


const API = axios.create({
    baseURL: "http://127.0.0.1:5000/api"
});


// ================================
// REGISTER
// ================================

export function registerUser(userData) {

    return API.post(
        "/auth/register",
        userData
    );

}


// ================================
// LOGIN
// ================================

export function loginUser(userData) {

    return API.post(
        "/auth/login",
        userData
    );

}


// ================================
// GET ALL TICKETS
// ================================

export function getTickets() {

    return API.get(
        "/tickets"
    );

}


// ================================
// GET ONE TICKET
// ================================

export function getTicket(ticketId) {

    return API.get(
        `/tickets/${ticketId}`
    );

}


// ================================
// CREATE TICKET
// ================================

export function createTicket(ticketData) {

    return API.post(
        "/tickets",
        ticketData
    );

}


// ================================
// UPDATE TICKET
// ================================

export function updateTicket(
    ticketId,
    ticketData
) {

    return API.put(
        `/tickets/${ticketId}`,
        ticketData
    );

}


// ================================
// DELETE TICKET
// ================================

export function deleteTicket(ticketId) {

    return API.delete(
        `/tickets/${ticketId}`
    );

}