const jsPsych = initJsPsych({
  extensions: [{ type: jsPsychExtensionMouseTracking, params: { minimum_sample_time: 16 }}],
  on_finish: () => Course.finish(jsPsych, "k-strategy-game")
});

// values for the experiment
let history = [] // choices of participant
let current_bot = NaN // currently employed bot 
let bot_choice = 0 // last choice of the bot
let total_rewards = 0

const experiment_id = crypto.randomUUID()  


// prepare possible responses
let amounts = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
let response_options = jsPsych.randomization.shuffle(amounts)

///////////////////////////////////////////////////////////////
// bots - strategies with which players interact
function fixedBot(history){
  // fixed strategy - always returns 19
  const output = 19
  return output 
}

function randomBot(history){
// random strategy
// return random number between 11 and 20
let output = jsPsych.randomization.randomInt(11, 20)
return output 
}

function adaptiveBot(history){
// adaptive strategy
// take the last choice of the player and return one less
let output = 0

if (history.at(-1) === 11){
  output = 20
}

else if (history.length === 0){
  output = 20
}

else {
  output = history.at(-1) - 1
}

return output
}

function practiceBot(history){
// Bot that operates with fixed values

// values that can be returned by the bot
const values = [12, 11, 11, 12, 11, 19, 19, 19, 19]
return values[history.length] 
}
///////////////////////////////////////////////////////////////

const instructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>INITIAL INSTRUCTIONS</p>`,
  choices: ["Begin"], data: { task: "instructions"}
};

const practiceInstructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>PRACTICE BEFORE YOU START</p>`,
  choices: ["Begin"], data: { task: "blocIknstructions"}

};

const blockInstructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>NEW BLOCK</p>`,
  choices: ["Begin"], data: { task: "blocIknstructions"}
};


const instructionsAfterPractice = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>INSTRUCTIONS AFTER PRACTICE</p>`,
  choices: ["Go to test"], data: { task: "instructionsAfterPractice" }
};

const instructionsAfterTrial = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>INSTRUCTIONS AFTER PRACTICE</p>`,
  choices: ["Go to test"], data: { task: "instructionsAfterPractice" }
};


const debriefing = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>DEBRIEF</p>`,
  choices: ["COntinue"], data: { task: "debriefing" }
};


const trialInstructions = {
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
  stimulus: "<p>What amount do you request?</p>",
  choices: [],
  data: {
    task: "intertemporal_choice"
  },

  on_start: trial => {
    trial.choices = response_options;
    bot_choice = current_bot(history)
    


  },
  on_finish: data => {
    data.choice = response_options[data.response];

    participant_choice = data.choice

    output = payoff(participant_choice, bot_choice)
    total_rewards += output

    // save the response of the player
    history.push(response_options[data.response])
  }
}

const feedback = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () =>{

    return `<p>You gained ${output}$
    Your cumultive reward is ${total_rewards}$</p>`

  },
  // log the results
  on_finish: data => {
    data.reward = output;
    data.total_rewards = total_rewards;
    data.bot_choice = bot_choice;
    data.player_choice = participant_choice;
  },



  choices: ["Continue"],
  data: { task: "feedback" }
};


const showResuls = {
  type: jsPsychHtmlButtonResponse,
  choices: ["Finish"],
};


function makeBlock(blockInstructions, bot, rounds=10) {
  // Creates a block of stimuli by repeating it a number of times.
   
  // block id
  const id = crypto.randomUUID()  


  return {
    // repeat each stimuli 5 times
    timeline: [blockInstructions,
      {timeline: [singleChoice, feedback], repetitions: rounds}],

    on_timeline_start: () => {
      console.log(`We start with the following parameters:\
        history: ${history}
        bot: ${current_bot}
        bot last choice: ${bot_choice}
        total rewards: ${total_rewards}`),
      
      // set the variables
      current_bot = bot

      // new history
      history = []
      bot_choice = 0
      total_rewards = 0

    },

    on_timeline_finish: () => {
      console.log('The block procedure just finished.')      
        },

    data: {block_id: id,
    bot_name: bot.name,
    experiment_id: experiment_id
    },
  };
}


function payoff(participant_choice, bot_choice){
  // evaluates participant response givent the bot's response

  let output = 0

  // case 1: player's choice is 1 more than
  // bot's choice
  if (participant_choice + 1 === bot_choice) {
    output =  participant_choice + 20
    }
  
  // case 2: no sucess 
  else {
    output = participant_choice
    }

  return output
}


// bots
const bots = [fixedBot, randomBot, adaptiveBot]
let blocks = []

for (bot of bots){
  blocks.push(makeBlock(blockInstructions, bot))
}

// make intructions for practice
const practiceBlock = makeBlock(practiceInstructions, practiceBot, 4)

// blocks = jsPsych.randomization.shuffle(blocks);
jsPsych.run([instructions, practiceInstructions, practiceBlock, instructionsAfterPractice, trialInstructions, blocks, instructionsAfterTrial, debriefing]);
