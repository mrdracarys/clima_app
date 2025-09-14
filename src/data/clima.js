export default async function getClima(lat, lon, startDate, endDate) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    hourly: "temperature_2m",
    start_date: startDate,
    end_date: endDate,
    timezone: "auto",
  });

  const url = `https://archive-api.open-meteo.com/v1/era5?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Error consultando Open-Meteo");
  const data = await res.json();

  return {
    time: data?.hourly?.time ?? [],
    temperature: data?.hourly?.temperature_2m ?? [],
  };
}