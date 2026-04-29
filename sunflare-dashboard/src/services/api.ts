const API="http://127.0.0.1:8000";

export async function getForecast(){
const res=await fetch(`${API}/forecast`);
return res.json();
}