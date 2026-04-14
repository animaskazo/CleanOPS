import ical from 'node-ical';

const url = "https://www.airbnb.com/calendar/ical/38614769.ics?s=523c9b3fc06e788eb8ccfa80bf857fc7";

async function test() {
  try {
    const data = await ical.async.fromURL(url);
    console.log("Success with no headers:", Object.keys(data).length, "items");
  } catch (e) {
    console.log("Error no headers:", e.message);
  }
}

test();
