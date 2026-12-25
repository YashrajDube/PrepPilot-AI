import api from "../../api";
const BASE="/mock-interviews";
export const mockInterviewService={create:p=>api.post(BASE,p),nextQuestion:(id,p)=>api.post(`${BASE}/${id}/next-question`,p),submitAnswer:(id,p)=>api.post(`${BASE}/${id}/answers`,p),complete:id=>api.post(`${BASE}/${id}/complete`),history:()=>api.get(BASE),report:id=>api.get(`${BASE}/${id}/report`)};
