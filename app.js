const jsPsych = initJsPsych({
  extensions: [{ type: jsPsychExtensionMouseTracking, params: { minimum_sample_time: 16 } }],
  on_finish: () => Course.finish(jsPsych, "meeting-05-live")
});

// estimates for the delay
let estimates = []

// randomize the order
const optionOrder = jsPsych.randomization.shuffle(["now", "later"]);
jsPsych.data.addProperties({ left_option: optionOrder[0], right_option: optionOrder[1] });

const instructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>INITIAL INSTRUCTIONS</p>`,
  choices: ["Begin"], data: { task: "instructions" }
};

const instructions_after_practice = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>INSTRUCTIONS AFTER PRACTICE</p>`,
  choices: ["Go to test"], data: { task: "instructions" }
};

const debriefing = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>DEBRIEF</p>`,
  choices: ["COntinue"], data: { task: "instructions" }
};


const startTrial = {
  type: jsPsychHtmlButtonResponse,
  stimulus: '<div class="choice-arena"><p class="choice-prompt">Click Start when you are ready.</p></div>',
  choices: ["Start"],
  button_layout: "flex",
  css_classes: ["choice-task"],
  button_html: label => `<button class="jspsych-btn" id="start-button">${label}</button>`,
  data: { task: "pointer_start" }
};


const decisionTrial = {
  // trial decision schema for introducion
  type: jsPsychHtmlButtonResponse,
  stimulus: '<div class="choice-arena" id="choice-arena"><p class="choice-prompt">INSTRUCTIONS</p><div id="start-region"></div></div>',
  choices: [],
  button_layout: "flex",
  css_classes: ["choice-task"],
  button_html: (label, index) => {
    const id = ["left-choice", "right-choice"][index];
    return `<button class="jspsych-btn offer" id="${id}">${label}</button>`;
  },
  data: {
    task: "intertemporal_choice"
  },


  on_start: trial => {
    // const now = jsPsych.evaluateTimelineVariable("amount_now");
    // const later = jsPsych.evaluateTimelineVariable("amount_later");
    // const days = jsPsych.evaluateTimelineVariable("delay_days");
    const labels = {
      now: `<span class="amount">${4}</span>`,
      later: `<span class="amount">${4}</span>`
    };
    trial.choices = optionOrder.map(option => labels[option]);
  },
  on_finish: data => {
    data.choice = optionOrder[data.response];
  }
};

const showResuls = {
  type: jsPsychHtmlButtonResponse,
  choices: ["Finish"],
};


// blocks = jsPsych.randomization.shuffle(blocks);
jsPsych.run([instructions, startTrial, decisionTrial, instructions_after_practice, debriefing]);
