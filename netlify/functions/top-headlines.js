/* eslint-disable */

exports.handler = async function (event) {
  try {
    const params = event.queryStringParameters || {};

    const category = params.category || "general";
    const lang = params.lang || "en";
    const max = params.max || "15";

    const API_KEY = process.env.VITE_GNEWS_KEY;

    if (!API_KEY) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "API key missing" }),
      };
    }

    const gnewsURL =
      `https://gnews.io/api/v4/top-headlines` +
      `?category=${category}&lang=${lang}&max=${max}&apikey=${API_KEY}`;

    // ✅ fetch is already available in Netlify
    const response = await fetch(gnewsURL);
    const data = await response.json();

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify(data),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Failed to fetch news",
        details: error.message,
      }),
    };
  }
};
