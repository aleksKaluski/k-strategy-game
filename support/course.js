/* Instructor-supplied development helpers. Experiment logic stays in app.js. */
window.Course = {
  summarize(rows) {
    const correct = rows.filter((row) => row.correct === true);
    const timed = correct.filter((row) => Number.isFinite(row.rt));
    return {
      n: rows.length,
      omissions: rows.filter((row) => row.response === null).length,
      accuracy: rows.length ? Math.round(100 * correct.length / rows.length) : null,
      meanRT: timed.length ? Math.round(timed.reduce((sum, row) => sum + row.rt, 0) / timed.length) : null
    };
  },
  format(value, unit = "") {
    return value === null ? "N/A (no eligible trials)" : `${value}${unit}`;
  },
  finish(jsPsych, filename = "classroom-pilot") {
    const host = jsPsych.getDisplayElement();
    host.innerHTML = `<section class="card"><h1>Classroom pilot complete</h1>
      <p>Results are in this browser's memory. Download them before closing or refreshing.</p>
      <p><button class="jspsych-btn" id="save-csv">Download CSV</button>
      <button class="jspsych-btn" id="save-json">Download JSON</button>
      <button class="jspsych-btn" id="show-data">Inspect data</button></p>
      <pre id="data-preview" style="text-align:left;white-space:pre-wrap"></pre></section>`;
    document.querySelector("#save-csv").onclick = () => jsPsych.data.get().localSave("csv", `${filename}.csv`);
    document.querySelector("#save-json").onclick = () => jsPsych.data.get().localSave("json", `${filename}.json`);
    document.querySelector("#show-data").onclick = () => {
      document.querySelector("#data-preview").textContent = jsPsych.data.get().json(true);
    };
  }
};
