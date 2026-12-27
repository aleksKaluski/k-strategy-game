const jsPsych = initJsPsych({
  extensions: [{ type: jsPsychExtensionMouseTracking, params: { minimum_sample_time: 16 } }],
  on_finish: () => Course.finish(jsPsych, "meeting-05-live")
});


// prepare possible responses
let amounts = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
let response_options = jsPsych.randomization.shuffle(amounts)


// randomize the order
const optionOrder = jsPsych.randomization.shuffle(["now", "later"]);
jsPsych.data.addProperties({ left_option: optionOrder[0], right_option: optionOrder[1] });


const instructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>INITIAL INSTRUCTIONS</p>`,
  choices: ["Begin"], data: { task: "instructions" }
};

const blockInstructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>BLOCK A</p>`,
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



const singleChoice = {
  // A single choice for the study. It has to be multiplied 
  // into blocks.
  type: jsPsychHtmlButtonResponse,
  stimulus: "<p>What amount do you request?</p>",  choices: [],

  data: {
    task: "intertemporal_choice"
  },

  on_start: trial => {
    const labels = {
      now: `<span class="amount">${4}</span>`,
      later: `<span class="amount">${4}</span>`
    };
    trial.choices = response_options;
  },
  on_finish: data => {
    data.choice = response_options[data.response];
  }
}


const feedback = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>PLACEHOLDER FOR FEEDBACK</p>`,
  choices: ["Continue"], data: { task: "instructions" }
};



const showResuls = {
  type: jsPsychHtmlButtonResponse,
  choices: ["Finish"],
};


function makeBlock(blockInstructions) {
  // Creates a block of stimuli by repeating it a number of times.
   
  // block id
  const id = crypto.randomUUID()  


  return {
    // repeat each stimuli 5 times
    timeline: [blockInstructions,
      {timeline: [singleChoice, feedback], repetitions: 5 }],

    on_timeline_start: () => {
      console.log('The block procedure just started.')
    },

    on_timeline_finish: () => {
      console.log('The block procedure just finished.')
        },

    data: {id: id},
  };
}

// blocks = jsPsych.randomization.shuffle(blocks);
jsPsych.run([instructions, startTrial, makeBlock(blockInstructions), instructions_after_practice, debriefing]);
