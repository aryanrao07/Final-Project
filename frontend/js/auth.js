const API_BASE = window.API_BASE || 'http://localhost:5000/api';
function setToken(token){ localStorage.setItem('sf_token', token); }
function getToken(){ return localStorage.getItem('sf_token'); }
function clearToken(){ localStorage.removeItem('sf_token'); }
window.SF = { API_BASE, setToken, getToken, clearToken };
