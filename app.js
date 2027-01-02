const jsPsych = initJsPsych({
  extensions: [{ type: jsPsychExtensionMouseTracking, params: { minimum_sample_time: 16 }}],
  on_finish: () => Course.finish(jsPsych, "k-strategy-game")
});

// values for the experiment
let history = [] // choices of participant
let current_bot = NaN // currently employed bot 
let bot_choice = 0 // last choice of the bot
let total_player_rewards = 0
let total_bot_rewards = 0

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
// bot that operates with fixed values

// values that can be returned by the bot
const values = [19, 19, 19, 17, 16, 19, 17, 15, 20]
return values[history.length] 
}
///////////////////////////////////////////////////////////////

const consent = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<h2>K-Strategy Game</h2>

<p>
This experiment examines your strategic thinking and the intuitions behind your choices in multi-turn games.
</p>

<p>
To proceed, please click the <strong>I agree</strong> button. By clicking it, you agree to take part in the experiment. Your data will be anonymized.
</p>

<p>
You can withdraw your consent at any time.
</p>`,

  choices: ["I agree"],
  data: { task: "consent form"}
};

const task = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<h2>Instructions</h2>

<p>
You will participate in a game against another player. The goal of the game is to maximize the reward that you acquire in $. You will play in three blocks, each time against a player with a different strategy. The game is very simple.
</p>

<p>
<em>You and another player are playing a game in which each player requests an amount of money. The amount must be an integer between $11 and $20. Each player will receive the amount he requests. A player will receive an additional amount of $20 if he asks for exactly $1 less than the other player.</em>
</p>

<p>
<em>What amount of money would you request?</em>
</p>

<p>
A few points worth taking into account: (i) After each turn, you will see a feedback screen with information regarding the number of points that you gathered. (ii) Your aim is to maximize the reward. The best result is achieved if you ask for exactly $1 less than the other player (e.g. you ask for $12, he asks for $13). Remember: the other player knows it too. (iii) The strategy of the other player changes between the blocks.
<p>
Proceed to the practice block. The results of this block won't be evaluated.
</p>`,

  choices: ["Begin practice"],
  data: { task: "instructions"}
};


const practiceInstructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>PRACTICE BLOCK</p>`,
  choices: ["Begin"], data: { task: "blocIknstructions"}

};

const blockInstructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<h2>New Block</h2>

<p>
You are about to move to another block. Remeber that you opponent can change the strategy.
</p>

</p>`,
  choices: ["Begin"],
  data: { task: "blocIknstructions"}
};


const instructionsAfterPractice = {
  type: jsPsychHtmlButtonResponse,
  stimulus: 
  `<h2>End of Practive Block</h2>

  <p>
  The practice is over now. The real experiment is going to start soon. Good luck!
  </p>`,
  choices: ["Go to test"],
   data: { task: "instructionsAfterPractice" }
};

const instructionsAfterTrial = {
  type: jsPsychHtmlButtonResponse,
  stimulus: `<p>The experiment is fisnihed. Thank you for participation!</p>`,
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
  stimulus: "<p>What amount of $ do you request?</p>",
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

    player_output = payoff(participant_choice, bot_choice)
    total_player_rewards += player_output

    bot_output = payoff(bot_choice, participant_choice)
    total_bot_rewards += bot_output

    // save the response of the player
    history.push(response_options[data.response])
  }
}

const feedback = {
  type: jsPsychHtmlButtonResponse,
  stimulus: () =>{

////////////////////////////////
// return table made by Claude!
return `
  <div class="card">
    <h2>You gained $${player_output}</h2>
    <table class="feedback-table">
      <tr><th></th><th>You</th><th>Opponent</th></tr>
      <tr><td>Requested</td><td>$${participant_choice}</td><td>$${bot_choice}</td></tr>
      <tr><td>Gained this round</td><td>$${player_output}</td><td>$${bot_output}</td></tr>
      <tr><td>Total</td><td>$${total_player_rewards}</td><td>$${total_bot_rewards}</td></tr>
    </table>
  </div>
`
////////////////////////////////

  },
  // log the results
  on_finish: data => {
    data.reward = player_output;
    data.total_player_rewards = total_player_rewards;
    data.bot_choice = bot_choice;
    data.player_choice = participant_choice;
    data.total_bot_rewards = total_bot_rewards;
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
        total rewards: ${total_player_rewards}
        total bot rewards: ${total_bot_rewards}`),
      
      // set the variables
      current_bot = bot

      // new history
      history = []
      bot_choice = 0
      total_player_rewards = 0
      total_bot_rewards = 0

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

for (const bot of bots) {
  blocks.push(makeBlock(blockInstructions, bot))
}

// make intructions for practice
const practiceBlock = makeBlock(practiceInstructions, practiceBot, 4)

// blocks = jsPsych.randomization.shuffle(blocks);
jsPsych.run([consent, task, practiceBlock, instructionsAfterPractice, trialInstructions, blocks, instructionsAfterTrial, debriefing]);
