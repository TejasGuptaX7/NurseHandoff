const BASE = '/api'

export const api = {
  getPatients: () => fetch(`${BASE}/patients`).then(r => r.json()),
  getPatient: (id) => fetch(`${BASE}/patients/${id}`).then(r => r.json()),
  getHandoffs: () => fetch(`${BASE}/handoffs`).then(r => r.json()),
  getHandoff: (id) => fetch(`${BASE}/handoffs/${id}`).then(r => r.json()),
  createHandoff: (data) => fetch(`${BASE}/handoffs`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(r => r.json()),
  askQuestion: (id, question) => fetch(`${BASE}/handoffs/${id}/ask`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question })
  }).then(r => r.json()),
  ackHandoff: (id, nurseIn) => fetch(`${BASE}/handoffs/${id}/ack`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nurseIn })
  }).then(r => r.json()),
}