import { useEffect, useMemo, useState } from 'react'
import './App.css'

const DISCORD_INVITE = 'https://discord.com/'
const REQUIRED_ADMIN_ROLE = '1500117816798613715'
const DISCORD_OAUTH_CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID
const DEFAULT_DISCORD_REDIRECT_PATH = '/auth/discord/callback'

function getDiscordRedirectUri() {
  const configured = import.meta.env.VITE_DISCORD_REDIRECT_URI
  const invalidConfigured = !configured || configured.includes('YOUR_')
  if (invalidConfigured) {
    return `${window.location.origin}${DEFAULT_DISCORD_REDIRECT_PATH}`
  }

  try {
    return new URL(configured).toString()
  } catch {
    return `${window.location.origin}${DEFAULT_DISCORD_REDIRECT_PATH}`
  }
}

const DISCORD_REDIRECT_URI = getDiscordRedirectUri()
const DISCORD_OAUTH_SCOPES = 'identify'
const DISCORD_OAUTH_RESPONSE_TYPE = 'code'
const DISCORD_OAUTH_PROMPT = 'consent'

function hasRequiredDiscordRole(roles) {
  return Array.isArray(roles) && roles.some((role) => String(role) === REQUIRED_ADMIN_ROLE)
}
const DISCORD_AUTH_URL = DISCORD_OAUTH_CLIENT_ID
  ? `https://discord.com/api/oauth2/authorize?client_id=${DISCORD_OAUTH_CLIENT_ID}&redirect_uri=${encodeURIComponent(
      DISCORD_REDIRECT_URI,
    )}&response_type=${DISCORD_OAUTH_RESPONSE_TYPE}&scope=${DISCORD_OAUTH_SCOPES}&prompt=${DISCORD_OAUTH_PROMPT}`
  : null
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5174'

const applications = [
  {
    key: 'flight-deck',
    title: 'Flight Deck',
    badge: 'Pilot',
    description: 'Section 1 of 6 KLM Pilot Application Form',
    cardImage: '/pilot-ma.png',
    intro:
      "Come and explore the skies with KLM! Take the responsibility of flying our planes and providing an unforgettable experience for our passengers. If your unsure about anything don't hesitate to open a ticket in the KLM communications server.",
    requirements: [
      'Age must be 13 or over',
      'Must have proficient grammar in the application when answering questions and must be fluent in the English Language.',
      'Must have over 1000+ minutes in PTFS',
      'Previous Experience in PTC Airlines is recommended.',
      'No use of AI.',
      'Do not ask for your results or your application form will be considered as a fail.',
    ],
    sections: [
      { title: 'Section 1 of 6', note: 'Flight Deck Application Overview', fields: [] },
      {
        title: 'Section 2 of 6',
        note: 'Bio Data Description (optional)',
        fields: [
          { name: 'robloxUsername', label: 'What is your Roblox username? *', type: 'text' },
          { name: 'discordUsername', label: 'What is you Discord username? *', type: 'text' },
          { name: 'discordId', label: 'What is you Discord ID? *', type: 'text' },
          { name: 'discordActivity', label: 'On a scale of 1 to 10, how active are you in Discord? *', type: 'scale' },
          { name: 'robloxActivity', label: 'On a scale of 1 to 10, how active are you in Roblox? *', type: 'scale' },
          { name: 'ptfsMinutes', label: 'How many minutes do you have in PTFS? *', type: 'text' },
          { name: 'timezone', label: 'What is you timezone? (state clearly UTC/GMT) *', type: 'text' },
          {
            name: 'hasMic',
            label: 'Do you have a mic to speak during flights? (recommended) *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        title: 'Section 3 of 6',
        note: 'Pre-Application Form Answers must have a minimum of 2+ sentences.',
        fields: [
          {
            name: 'whyKlm',
            label: 'Why do you want to work in KLM? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'previousExperience',
            label: 'Do you have any previous experience? List if you do. *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'standOut',
            label: 'Why do you think you stand out more than other applicants? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'departmentFit',
            label: 'Why do you think you are fit for this department? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
        ],
      },
      {
        title: 'Section 4 of 6',
        note: 'Practical Examination Description (optional)',
        fields: [
          { name: 'pushbackRequest', label: 'How should you request for pushback from the ATC? *', type: 'text' },
          {
            name: 'groundCrewMessage',
            label: 'What should you tell the Ground Crew when they are pushing you back? *',
            type: 'radio',
            options: [
              "Faster! Don't have all day.",
              'Tail left, tail right!',
              'Swear at them in VC',
              'Please follow standard pushback procedure and communicate clearly.',
            ],
          },
          {
            name: 'taxiThrottle',
            label: 'What should the throttle percentage be at when you are taxing? *',
            type: 'radio',
            options: ['25%-35%', '5%-6%', '10%-20%'],
          },
          {
            name: 'stopCruising',
            label: 'When should you stop cruising? *',
            type: 'radio',
            options: ['When all flight attendants have sat down and the flight host said so', 'When First Officer says so', 'Whenever you want'],
          },
          {
            name: 'approachGate',
            label: 'What should you do when approaching jetway/gate? *',
            type: 'radio',
            options: ["Follow Marshall's instrcutions", 'Jump out of the plane and abandon it', 'Fly the plane again back to the departure airport'],
          },
          {
            name: 'firstOfficerCommands',
            label: 'Give me 2 examples of you giving commands to the First Officer on what to do by giving them limited controls in the cockpit. *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'whoShouldFly',
            label: 'Who should fly the plane? *',
            type: 'radio',
            options: ['Yourself', 'First Officer', 'All of the above'],
          },
        ],
      },
      {
        title: 'Section 5 of 6',
        note: 'End of application',
        fields: [
          {
            name: 'understandTraining',
            label: 'Do you understand that if you pass, you have to complete intense training within 3 weeks? *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
          {
            name: 'attendFlights',
            label: 'Do you understand you have to attend at least 2 flight per month? *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
          {
            name: 'noResults',
            label: 'Do you understand that you are strictly not allowed to ask for your results? *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        title: 'Section 6 of 6',
        note: 'Completion Description (optional)',
        summary:
          'You have officially completed the application. Ensure you have: - Met all requirements (Age requirement, question sentences requirement, PTFS Minute requirement and etc.) - Questions are more than 2+ sentences - Your Spelling, Punctuation and Grammar in your responses. - This is your final chance to change and perfect your application!',
        fields: [],
      },
    ],
  },
  {
    key: 'cabin-crew',
    title: 'Cabin Crew / Airport Staff',
    badge: 'Cabin Crew',
    description: 'Section 1 of 6 KLM Cabin Crew/Airport Staff Application',
    cardImage: '/cc-me.png',
    intro:
      "Come up toserve and join our amazing cabin crew and airport staff team! Provide an unforgettable experience for our passengers and support the flight deck in their operations. If your unsure about anything don't hesitate to open a ticket in the KLM communications server.",
    requirements: [
      'Age must be 13 or over',
      'Must have proficient grammar in the application when answering questions and must be fluent in the English Language.',
      'Must have over 300+ minutes in PTFS',
      'Previous Experience in the PTC Airlines is recommended.',
      'No use of AI.',
      'Do not ask for your results or your application form will be considered as a fail.',
    ],
    sections: [
      { title: 'Section 1 of 6', note: 'Cabin Crew / Airport Staff Application Overview', fields: [] },
      {
        title: 'Section 2 of 6',
        note: 'Bio Data Description (optional)',
        fields: [
          { name: 'username', label: 'What is your username? *', type: 'text' },
          { name: 'discordUsername', label: 'What is you discord username? *', type: 'text' },
          { name: 'discordId', label: 'What is you Discord ID? *', type: 'text' },
          { name: 'discordActivity', label: 'On a scale of 1 to 10, how active are you in Discord? *', type: 'scale' },
          { name: 'robloxActivity', label: 'On a scale of 1 to 10, how active are you in Roblox? *', type: 'scale' },
          { name: 'ptfsMinutes', label: 'How many minutes do you have in PTFS? *', type: 'text' },
          { name: 'timezone', label: 'What is you timezone? (state it clearly GMT/UTC) *', type: 'text' },
          {
            name: 'hasMic',
            label: 'Do you have a microphone to speak in flights? (not recommended) *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        title: 'Section 3 of 6',
        note: 'Pre-Application Questions Answers must have a minimum of 2+ sentences.',
        fields: [
          {
            name: 'whyKlm',
            label: 'Why do you want to work at KLM? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'previousExperience',
            label: 'Do you have any previous experience? List if you do. *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'standOut',
            label: 'Why do you think you stand out more than other applicants? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'departmentFit',
            label: 'Why do you think you are fit for this department? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
        ],
      },
      {
        title: 'Section 4 of 6',
        note: 'Practical Examination Description (optional)',
        fields: [
          { name: 'prepareBoarding', label: 'What should you do to prepare for boarding? *', type: 'text' },
          {
            name: 'correctService',
            label: 'Which of the following answers are correct? *',
            type: 'radio',
            options: [
              'We should troll and leave passengers unattended during cruising.',
              'We should ask a passenger what they would like and also recommending them some dishes during meal service.',
              'We should not respond to passengers at all times.',
            ],
          },
          {
            name: 'boardingGreeting',
            label: 'Give me an example of what you should say to the passengers when boarding has started. Please provide a sentence. *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'safetyDemonstrations',
            label: 'Wen should saftey demostrations start? *',
            type: 'radio',
            options: ['When landing', 'During boarding', 'When taxing to runway to takeoff'],
          },
          {
            name: 'checkInSteps',
            label: 'What are things you should do when checking-in a passenger? *',
            type: 'radio',
            options: [
              'Ask for ticket/passport',
              'Ask about the new movie that just released',
              'Goof around and act unprofessional',
              'Confirm their destination',
              'Ask for any checked-in baggage/luggage',
              'Troll',
            ],
          },
          {
            name: 'typingSpeed',
            label: 'How fast can you type and serve passengers *',
            type: 'radio',
            options: ['Extremely slow', '1', '2', '3', '4', '5', 'Extremely fast'],
          },
          {
            name: 'mealService',
            label: 'When should you start meal service? *',
            type: 'radio',
            options: [
              'When flight deck, flight host has announced meal service has started and the plane has cruised.',
              'Right after takeoff immediately',
              'Whenever you want',
            ],
          },
        ],
      },
      {
        title: 'Section 5 of 6',
        note: 'End of application',
        fields: [
          {
            name: 'understandTraining',
            label: 'Do you understand that if you pass, you have to complete intense training within 3 weeks? *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
          {
            name: 'attendFlights',
            label: 'Do you understand you have to attend at least 2 flights per month? *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
          {
            name: 'noResults',
            label: 'Do you understand that you are strictly not allowed to ask for your results? *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        title: 'Section 6 of 6',
        note: 'Completion Description (optional)',
        summary:
          'You have officially completed the application. Ensure you have: - Met all requirements (Age requirement, question sentences requirement, PTFS Minute requirement and etc.) - Questions are more than 2+ sentences - Your Spelling, Punctuation and Grammar in your responses. - This is your final chance to change and perfect your application!',
        fields: [],
      },
    ],
  },
  {
    key: 'ground-operations',
    title: 'Ground Operations',
    badge: 'Ground Crew',
    description: 'Section 1 of 5 KLM Ground Crew Application Form',
    cardImage: '/gc-me.png',
    intro:
      "Come and marchal your way to success with KLM! Join our Ground Operations team and support the flight deck in their operations and provide an unforgettable experience for our passengers. If your unsure about anything don't hesitate to open a ticket in the KLM communications server.",
    requirements: [
      'Age must be 13 or over',
      'Must have proficient grammar in the application when answering questions and must be fluent in the English Language.',
      'Must have over 300+ minutes in PTFS',
      'Previous Experience in the Air industry is recommended.',
      'No use of AI.',
      'Do not ask for your results or your application form will be considered as a fail.',
    ],
    sections: [
      { title: 'Section 1 of 5', note: 'Ground Crew Application Overview', fields: [] },
      {
        title: 'Section 2 of 5',
        note: 'Bio Data Description (optional)',
        fields: [
          { name: 'robloxUsername', label: 'What is your Roblox username? *', type: 'text' },
          { name: 'discordUsername', label: 'What is your Discord username? *', type: 'text' },
          { name: 'discordId', label: 'What is your Discord ID? *', type: 'text' },
          { name: 'discordActivity', label: 'On a scale of 1 to 10, how active are in Discord? *', type: 'scale' },
          { name: 'robloxActivity', label: 'On a scale of 1 to 10, how active are you in Roblox? *', type: 'scale' },
          { name: 'ptfsMinutes', label: 'How many minutes do you have in PTFS? *', type: 'text' },
          { name: 'timezone', label: 'What is you timezone? (state clearly UTC/GMT) *', type: 'text' },
          {
            name: 'hasMic',
            label: 'Do you have a mic to speak in flights? (not needed) *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        title: 'Section 3 of 5',
        note: 'Pre-Application Questions Answers must have a minimum of 2+ sentences.',
        fields: [
          {
            name: 'whyKlm',
            label: 'Why do you want to work in KLM? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'previousExperience',
            label: 'Do you have any previous experience? List if you do. *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'standOut',
            label: 'Why do you think you stand out more than other applicants? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'departmentFit',
            label: 'Why do you think you are fit for this department? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
        ],
      },
      {
        title: 'Section 4 of 5',
        note: 'Paratical Examination Description (optional)',
        fields: [
          {
            name: 'purposeGroundCrew',
            label: 'What is the purpose of being a Ground Crew? *',
            type: 'radio',
            options: ['Serve passengers meals', 'Fly the plane to the desinated destination', "Use vehicles given and support the plane's needs on the ground"],
          },
          {
            name: 'gatePrepare',
            label: 'When should you start preparing the gate for the arrival of the aircraft? *',
            type: 'radio',
            options: ['When plane has started descending to the runway', 'When plane has taken off', 'When plane has started cruising', 'When check-in has started'],
          },
          {
            name: 'fireTruckUse',
            label: 'When should the Fire Truck be used? *',
            type: 'radio',
            options: ['Whenever I want', 'When a plane is taking off', 'When there is an emergency and the plane has crashed at the runway'],
          },
          {
            name: 'followMeUse',
            label: 'Can Follow-Me Truck be used for transportation of staff? *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
          { name: 'pushbackMethod', label: 'How should you pushback the aircraft? *', type: 'text' },
        ],
      },
      {
        title: 'Section 5 of 5',
        note: 'End of Application',
        fields: [
          {
            name: 'understandTraining',
            label: 'Do you understand that if you pass, you have to complete intense training within 3 weeks? *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
          {
            name: 'attendFlights',
            label: 'Do you understand you have to attend at least 3 flight per month? *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
          {
            name: 'noResults',
            label: 'Do you understand that you are strictly not allowed to ask for your results? *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
        ],
      },
    ],
  },
  {
    key: 'human-resources',
    title: 'Human Resources Intern',
    badge: 'HR Intern',
    description: 'Section 1 of 5 KLM Human Resources Application',
    cardImage:
      'https://yt3.googleusercontent.com/2Ic5KhpQP9C7_CV-oldHO0zPewtMOy7U5cuyhldaesFVHHQWHJDLJMAkMvcjdzPu0zP--hJT9g=s900-c-k-c0x00ffffff-no-rj',
    intro:
      "Join and support the server to your highest ability while having the time to read and help out with applications and providing support to the staff and members of KLM. If your unsure about anything don't hesitate to open a ticket in the KLM communications server.",
    requirements: [
      'Age must be 13 or over',
      'Must have proficient grammar in the application when answering questions and must be fluent in the English Language.',
      'Must have over 500+ minutes in PTFS',
      'Previous Experience in PTC Airlines is recommended.',
      'No use of AI.',
      'Do not ask for your results or your application form will be considered as a fail.',
    ],
    sections: [
      { title: 'Section 1 of 5', note: 'Human Resources Application Overview', fields: [] },
      {
        title: 'Section 2 of 5',
        note: 'KLM Human Resources Application Bio Data',
        fields: [
          { name: 'robloxUsername', label: 'What is your Roblox username? *', type: 'text' },
          { name: 'discordUsername', label: 'What is you Discord username? *', type: 'text' },
          { name: 'discordId', label: 'What is you Discord ID? *', type: 'text' },
          { name: 'discordActivity', label: 'On a scale of 1 to 10, how active are you in Discord? *', type: 'scale' },
          { name: 'robloxActivity', label: 'On a scale of 1 to 10, how active are you in Roblox? *', type: 'scale' },
          { name: 'ptfsMinutes', label: 'How many minutes do you have in PTFS? *', type: 'text' },
          { name: 'timezone', label: 'What is you timezone? (state clearly UTC/GMT) *', type: 'text' },
        ],
      },
      {
        title: 'Section 3 of 5',
        note: 'KLM Human Resources Application Pre-Application form Answers must have a minimum of 2+ sentences.',
        fields: [
          {
            name: 'whyKlm',
            label: 'Why do you want to work in KLM? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'previousExperience',
            label: 'Do you have any previous experience? List if you do. *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'standOut',
            label: 'Why do you think you stand out more than other applicants? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'departmentFit',
            label: 'Why do you think you are fit for this department? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
        ],
      },
      {
        title: 'Section 4 of 5',
        note: 'KLM Human Resources Application Practical Examination',
        fields: [
          {
            name: 'hrResponsibilities',
            label: 'What do you think are the responsibilities of being a Human Resources Staff? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'ticketResponse',
            label: 'If someone opened a ticket, what will you do? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'readApplications',
            label: 'How will you read applications? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'applicationNotes',
            label: 'What should you take note that when reading an application? *',
            type: 'radio',
            options: ['Spelling, grammar and punctuation', 'If they meet ALL the requirements', 'If they answered all questions in the Practical Examination correctly', 'All of the above'],
          },
          {
            name: 'chatConflict',
            label: 'If you see 2 people fighting in the #general chat, what will you do to resolve the issue? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'tamperedFiles',
            label: 'If someone has purposely tampered with the Human resources files, what will you do? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'hrFlights',
            label: 'Can Human Resources staff join flights? *',
            type: 'radio',
            options: ['Yes', 'No', 'No, they still have to apply for FD/CC/GC.'],
          },
        ],
      },
      {
        title: 'Section 5 of 5',
        note: 'KLM Human Resources Application End of application',
        fields: [
          {
            name: 'understandTraining',
            label: 'Do you understand that if you pass, you have to complete intense training within 3 weeks? *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
          {
            name: 'beActive',
            label: 'Do you understand you have to be active? *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
          {
            name: 'noResults',
            label: 'Do you understand that you are strictly not allowed to ask for your results? *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
        ],
        summary:
          'Before submitting You have officially completed with the application. Ensure you have: - Met all requirements (Age requirement, question sentences requirement, PTFS Minute requirement and etc.) - Questions are more than 2+ sentences - Your Spelling, Punctuation and Grammar in your responses. - This is your final chance to change and perfect your application!',
      },
    ],
  },
  {
    key: 'flight-operations',
    title: 'Flight Operations Intern',
    badge: 'FO Intern',
    description: 'Section 1 of 5 KLM Flight Operations Intern Application',
    cardImage:
      'https://yt3.googleusercontent.com/2Ic5KhpQP9C7_CV-oldHO0zPewtMOy7U5cuyhldaesFVHHQWHJDLJMAkMvcjdzPu0zP--hJT9g=s900-c-k-c0x00ffffff-no-rj',
    intro:
      "Come and plan your flights to success with KLM! Join our Flight Operations Intern team and support the flight deck and KLM overall in their operations and provide an unforgettable experience for our passengers. If your unsure about anything don't hesitate to open a ticket in the KLM communications server.",
    requirements: [
      'Age must be 13 or over',
      'Must have proficient grammar in the application when answering questions and must be fluent in the English Language.',
      'Must have over 150+ minutes in PTFS',
      'Previous Experience in the Air industry is recommended.',
      'No use of AI.',
      'Do not ask for your results or your application form will be considered as a fail.',
    ],
    sections: [
      { title: 'Section 1 of 5', note: 'Flight Operations Intern Application Overview', fields: [] },
      {
        title: 'Section 2 of 5',
        note: 'LM Flight Operations Intern Application Bio Data',
        fields: [
          { name: 'robloxUsername', label: 'What is your Roblox username? *', type: 'text' },
          { name: 'discordUsername', label: 'What is you Discord username? *', type: 'text' },
          { name: 'discordId', label: 'What is you Discord ID? *', type: 'text' },
          { name: 'discordActivity', label: 'On a scale of 1 to 10, how active are you in Discord? *', type: 'scale' },
          { name: 'robloxActivity', label: 'On a scale of 1 to 10, how active are you in Roblox? *', type: 'scale' },
          { name: 'ptfsMinutes', label: 'How many minutes do you have in PTFS? *', type: 'text' },
          { name: 'timezone', label: 'What is you timezone? (state clearly UTC/GMT) *', type: 'text' },
          {
            name: 'hasMic',
            label: 'Do you have a mic to speak during flights? (recommended) *',
            type: 'radio',
            options: ['Yes', 'No'],
          },
        ],
      },
      {
        title: 'Section 3 of 5',
        note: 'KLM Flight Operations Intern Application Personal Questions Must be 2+ sentences.',
        fields: [
          {
            name: 'whyWorkHere',
            label: 'Why do you want to work here at KLM? *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'positionInterest',
            label: 'Why are you interested in this position? List 2 weakness and strengths. *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
          {
            name: 'foiExperience',
            label: 'Do you have any experience working as an FOI? If yes, state here. *',
            type: 'textarea',
            validation: { minLength: 50, sentences: 2 },
          },
        ],
      },
      {
        title: 'Section 4 of 5',
        note: 'KLM Flight Operations Intern Application Responses inflight 50+ words required in each response!',
        fields: [
          {
            name: 'trollerResponse',
            label: 'What will you do when you spot a troller? *',
            type: 'textarea',
            validation: { minLength: 75, sentences: 2 },
          },
          {
            name: 'stationResponse',
            label: 'If you see a staff member not at their station, what will you do? *',
            type: 'textarea',
            validation: { minLength: 75, sentences: 2 },
          },
          {
            name: 'unprofessionalResponse',
            label: 'What will you do when you spot an unprofessional staff? *',
            type: 'textarea',
            validation: { minLength: 75, sentences: 2 },
          },
          {
            name: 'briefingContent',
            label: 'What should you usually include in pre-flight briefings? *',
            type: 'radio',
            options: [
              'Weather',
              'Special Events',
              'Trollers',
              'Gamenights',
              'Flight route (Destination -> Arrival)',
              'Roles and responsibilities',
              'Party things',
              'Random stuff',
              'Other:',
            ],
          },
          {
            name: 'airborneResponse',
            label: 'If you see a staff member falling out of the aircraft while it airborne and they re-attempt to get back in by flying a fighter jet up to the plane and jump, what will you do? *',
            type: 'textarea',
            validation: { minLength: 75, sentences: 2 },
          },
        ],
      },
      {
        title: 'Section 5 of 5',
        note: 'KLM Flight Operations Intern Application Completion of Application.',
        summary:
          'You completed this application! - Congratulations! You officially finished this application! - Thank you for applying. - Do note that you cannot change/submit a new application once this is submitted. - Ensure you followed and met the requirements. (including questions) - Results will be sent immediately after being read. - Do note that you must follow whatever you have said in this application if passed.',
        fields: [],
      },
    ],
  },
]

const numericScale = Array.from({ length: 10 }, (_, index) => `${index + 1}`)

function buildInitialAnswers(app) {
  const result = {}
  app.sections.forEach((section) => {
    section.fields.forEach((field) => {
      result[field.name] = ''
    })
  })
  return result
}

function countSentences(value) {
  return value
    .split(/[.!?]+/)
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0).length
}

function formatFieldName(name) {
  return name
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]/g, ' ')
    .replace(/^/, '')
    .trim()
}

function App() {
  const [page, setPage] = useState('home')
  const [discordConnected, setDiscordConnected] = useState(false)
  const [discordCode, setDiscordCode] = useState('')
  const [discordToken, setDiscordToken] = useState('')
  const [discordUserId, setDiscordUserId] = useState('')
  const [discordUsername, setDiscordUsername] = useState('')
  const [discordRoles, setDiscordRoles] = useState([])
  const [selectedAppKey, setSelectedAppKey] = useState('')
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const [submissions, setSubmissions] = useState([])
  const [appStatus, setAppStatus] = useState(
    applications.reduce((acc, app) => {
      acc[app.key] = true
      return acc
    }, {}),
  )
  const [warning, setWarning] = useState('')
  const [filter, setFilter] = useState('all')
  const [finishedSubmissions, setFinishedSubmissions] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [viewingSubmissionId, setViewingSubmissionId] = useState(null)
  const [resultData, setResultData] = useState({ result: 'Accepted', reason: '' })

  const selectedApp = useMemo(
    () => applications.find((app) => app.key === selectedAppKey),
    [selectedAppKey],
  )

  const hasAdminRole = discordConnected && hasRequiredDiscordRole(discordRoles)

  const highestRole = useMemo(() => {
    if (!discordRoles || discordRoles.length === 0) return 'No roles'
    if (hasRequiredDiscordRole(discordRoles)) return `Admin (${REQUIRED_ADMIN_ROLE})`
    return discordRoles[0]
  }, [discordRoles])

  const displayRank = useMemo(() => {
    if (!discordConnected) return ''
    if (hasRequiredDiscordRole(discordRoles)) return 'Admin'
    if (discordRoles && discordRoles.length) return discordRoles[0]
    return 'No roles'
  }, [discordConnected, discordRoles])

  const goToAdminPanel = () => {
    if (hasAdminRole) {
      setPage('admin')
      setWarning('')
      return
    }
    setWarning('You need the required Discord admin role to access the admin panel.')
  }

  useEffect(() => {
    const url = new URL(window.location.href)
    const code = url.searchParams.get('code')
    const hash = window.location.hash
    const token = hash ? new URLSearchParams(hash.slice(1)).get('access_token') : null

    if (code) {
      window.history.replaceState(null, '', window.location.pathname)
      setDiscordCode(code)
      setWarning('Discord connected. Verifying your roles...')
      return
    }

    if (token) {
      window.history.replaceState(null, '', window.location.pathname)
      setDiscordToken(token)
      setDiscordConnected(true)
      setWarning('Discord connected. Verifying your roles...')
    }
  }, [])

  useEffect(() => {
    if (!discordToken) return

    const controller = new AbortController()
    const fetchRoles = async () => {
      try {
        const identity = await fetch('https://discord.com/api/users/@me', {
          headers: {
            Authorization: `Bearer ${discordToken}`,
          },
          signal: controller.signal,
        })

        if (!identity.ok) {
          throw new Error('Unable to fetch Discord identity.')
        }

        const user = await identity.json()
        setDiscordUserId(user.id)
        setDiscordUsername(`${user.username}#${user.discriminator}`)

        const memberResponse = await fetch(`${API_BASE}/api/discord/member?userId=${user.id}`, {
          signal: controller.signal,
        })

        if (!memberResponse.ok) {
          throw new Error('Unable to verify Discord roles on the server.')
        }

        const payload = await memberResponse.json()
        const roles = payload.roles || []
        setDiscordRoles(roles)
        if (payload.admin || hasRequiredDiscordRole(roles)) {
          setWarning('Admin role detected. Admin panel access enabled.')
        } else {
          setWarning(
            `Discord connected, but admin role not found. Roles found: ${roles.length ? roles.join(', ') : 'none'}. ` +
              'If you have the role, make sure the bot is in the configured guild and the guild ID is correct.',
          )
        }
      } catch (error) {
        console.warn(error)
        setWarning(`Discord role verification failed: ${error.message}`)
      }
    }

    fetchRoles()
    return () => controller.abort()
  }, [discordToken])

  useEffect(() => {
    if (!discordCode) return

    const controller = new AbortController()
    const verifyCode = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/discord/callback?code=${encodeURIComponent(discordCode)}`, {
          signal: controller.signal,
        })

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}))
          throw new Error(payload.error || 'Unable to verify Discord roles on the server.')
        }

        const payload = await response.json()
        if (!payload.success) {
          throw new Error(payload.error || 'Discord role verification failed.')
        }

        setDiscordConnected(true)
        setDiscordUserId(payload.userId || '')
        setDiscordUsername(payload.username || '')
        const roles = payload.roles || []
        setDiscordRoles(roles)
        if (payload.admin || hasRequiredDiscordRole(roles)) {
          setWarning('Admin role detected. Admin panel access enabled.')
        } else {
          setWarning(
            `Discord connected, but admin role not found. Roles found: ${roles.length ? roles.join(', ') : 'none'}. ` +
              'If you have the role, make sure the bot is in the configured guild and the guild ID is correct.',
          )
        }
      } catch (error) {
        console.warn(error)
        setWarning(`Discord role verification failed: ${error.message}`)
      }
    }

    verifyCode()
    return () => controller.abort()
  }, [discordCode])

  useEffect(() => {
    const url = new URL(window.location.href)
    const hasAuthParams = url.searchParams.has('code') || window.location.hash.includes('access_token=')

    const saved = window.localStorage.getItem('klm-portal-state')
    if (!saved) return
    try {
      const parsed = JSON.parse(saved)
      if (!hasAuthParams) {
        setDiscordConnected(Boolean(parsed.discordConnected))
        setDiscordUserId(parsed.discordUserId || '')
        setDiscordUsername(parsed.discordUsername || '')
        setDiscordRoles(parsed.discordRoles || [])
      }
      setSubmissions(parsed.submissions || [])
      setFinishedSubmissions(parsed.finishedSubmissions || [])
      setAppStatus((prev) => ({ ...prev, ...(parsed.appStatus || {}) }))
    } catch (error) {
      console.warn('Failed to read saved portal state.', error)
    }
  }, [])

  useEffect(() => {
    if (page === 'admin' && !hasAdminRole) {
      setWarning('You need the required Discord admin role to access the admin panel.')
      setPage('home')
    }
  }, [page, hasAdminRole])

  useEffect(() => {
    window.localStorage.setItem(
      'klm-portal-state',
      JSON.stringify({ discordConnected, discordUserId, discordUsername, discordRoles, submissions, finishedSubmissions, appStatus }),
    )
  }, [discordConnected, discordUserId, discordRoles, submissions, finishedSubmissions, appStatus])

  const openApplication = (key) => {
    const isClosed = !appStatus[key]
    const needsDiscord = !discordConnected

    if (isClosed && needsDiscord) {
      setWarning('Could not apply: Discord is not connected and this application is currently closed.')
      return
    }

    if (needsDiscord) {
      setWarning('Could not apply: Please connect your Discord account before applying.')
      return
    }

    if (isClosed) {
      setWarning('Could not apply: This application is currently closed. Admin can open it from the dashboard.')
      return
    }

    const nextApp = applications.find((app) => app.key === key)
    if (!nextApp) return
    setSelectedAppKey(key)
    setAnswers(buildInitialAnswers(nextApp))
    setCurrentStep(0)
    setWarning('')
    setPage('form')
  }

  const handleDiscordConnect = () => {
    if (!DISCORD_AUTH_URL) {
      setWarning('Discord OAuth client ID is not configured. Set VITE_DISCORD_CLIENT_ID to enable verification.')
      return
    }
    window.location.href = DISCORD_AUTH_URL
  }

  const handleAnswerChange = (fieldName, value) => {
    setAnswers((current) => ({ ...current, [fieldName]: value }))
  }

  const currentSection = selectedApp?.sections[currentStep]

  const validateSection = () => {
    if (!currentSection) return true
    for (const field of currentSection.fields) {
      const value = String(answers[field.name] || '').trim()
      if (!value) {
        setWarning(`Please answer: ${field.label}`)
        return false
      }
      if (field.validation?.minLength && value.length < field.validation.minLength) {
        setWarning(`Please answer ${field.label} with at least ${field.validation.minLength} characters.`)
        return false
      }
      if (field.validation?.sentences && countSentences(value) < field.validation.sentences) {
        setWarning(`Please answer ${field.label} with at least ${field.validation.sentences} sentences.`)
        return false
      }
    }
    return true
  }

  const handleNext = () => {
    if (!validateSection()) return
    if (!selectedApp) return
    if (currentStep === selectedApp.sections.length - 1) {
      handleSubmit()
      return
    }
    setWarning('')
    setCurrentStep((step) => step + 1)
  }

  const handlePrevious = () => {
    setWarning('')
    setCurrentStep((step) => Math.max(step - 1, 0))
  }

  const handleSubmit = () => {
    if (!selectedApp) return
    if (!validateSection()) return
    const newSubmission = {
      id: Date.now(),
      appKey: selectedApp.key,
      title: selectedApp.title,
      timestamp: new Date().toISOString(),
      answers,
    }
    setSubmissions((prev) => [newSubmission, ...prev])
    setWarning('')
    setPage('admin')
  }

  const toggleAppStatus = (key) => {
    setAppStatus((current) => ({ ...current, [key]: !current[key] }))
  }

  const finishSubmission = (submissionId) => {
    const submission = submissions.find((s) => s.id === submissionId)
    if (submission) {
      setFinishedSubmissions((prev) => [submission, ...prev])
      setSubmissions((prev) => prev.filter((s) => s.id !== submissionId))
    }
  }

  const filteredSubmissions = useMemo(() => {
    let result = submissions.filter((submission) => filter === 'all' || submission.appKey === filter)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      result = result.filter((submission) => {
        const discordId = submission.answers.discordId || ''
        return String(discordId).toLowerCase().includes(query)
      })
    }
    return result
  }, [submissions, filter, searchQuery])

  const openCount = Object.values(appStatus).filter(Boolean).length
  const closedCount = Object.values(appStatus).filter((value) => !value).length

  const submitApplicationResult = async (submissionId) => {
    const submission = submissions.find((s) => s.id === submissionId)
    if (!submission) return

    const webhookUrl = 'https://discord.com/api/webhooks/1512464026938904577/bYdatkYnPb_UXQiqYr5UQvJ-dGJ6ytbWBjINrx7N3DCYBHeeKfgf-Jnm7OMMCAlooYGL'
    const applicantUsername = submission.answers.discordUsername || submission.answers.username || 'Unknown'
    const applicantId = submission.answers.discordId || 'Unknown'
    const issuredBy = discordUsername || discordUserId || 'Unknown'

    try {
      const embed = {
        title: `Application ${resultData.result}`,
        color: resultData.result === 'Accepted' ? 65280 : 16711680,
        fields: [
          { name: 'Applicant', value: applicantUsername, inline: true },
          { name: 'Discord ID', value: String(applicantId), inline: true },
          { name: 'Role', value: submission.title, inline: true },
          { name: 'Result', value: resultData.result, inline: true },
          { name: 'Issued By', value: issuredBy, inline: true },
          { name: 'Reason', value: resultData.reason || 'No reason provided', inline: false },
        ],
        timestamp: new Date().toISOString(),
      }

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ embeds: [embed] }),
      })

      if (!response.ok) {
        setWarning(`Failed to send webhook: ${response.statusText}`)
        return
      }

      const finishedItem = {
        id: submissionId,
        title: submission.title,
        timestamp: submission.timestamp,
        applicantUsername,
        applicantId,
        result: resultData.result,
        reason: resultData.reason,
        issuedBy: issuredBy,
        answers: submission.answers,
      }

      setFinishedSubmissions((prev) => [finishedItem, ...prev])
      setSubmissions((prev) => prev.filter((s) => s.id !== submissionId))
      setViewingSubmissionId(null)
      setResultData({ result: 'Accepted', reason: '' })
      setWarning('')
    } catch (error) {
      setWarning(`Error submitting result: ${error.message}`)
    }
  }

  return (
    <div className="portal-shell">
      <header className="topbar">
        <div className="topbar-copy">
          <span className="eyebrow">KLM PTFS STAFF APPLICATIONS</span>
          {discordConnected && (
            <div className="welcome-banner">
              <p className="welcome-text">
                {`Welcome (${discordUsername || discordUserId}) | (${displayRank})`}
              </p>
              <p className="welcome-note">
                {hasAdminRole
                  ? `Role ${REQUIRED_ADMIN_ROLE} detected — admin dashboard access enabled.`
                  : `Role ${REQUIRED_ADMIN_ROLE} required for admin dashboard access.`}
              </p>
            </div>
          )}
          <div className="topbar-status">
            {warning ? (
              <div className="warning-box" style={{ margin: 0 }}>{warning}</div>
            ) : (
              <>
                <p className="welcome-text" style={{ margin: 0 }}>
                  {discordConnected ? discordUsername || discordUserId : 'Discord not connected'}
                </p>
                {discordConnected && (
                  <p className="welcome-note" style={{ margin: '8px 0 0' }}>
                    {discordRoles.length ? `Roles: ${discordRoles.join(', ')}` : 'No roles returned'}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
        <div className="topbar-actions">
          <button className={page === 'home' ? 'nav-button active' : 'nav-button'} onClick={() => setPage('home')}>
            Applications
          </button>
          {hasAdminRole && (
            <button className={page === 'admin' ? 'nav-button active' : 'nav-button'} onClick={goToAdminPanel}>
              Admin Panel
            </button>
          )}
        </div>
      </header>

      <main className="content">
        {page === 'home' && (
          <>
            <section className="hero-panel">
              <div className="hero-copy">
                <span className="eyebrow">LOCKING UI</span>
                <h2>Apply for KLM positions to help grow the team.</h2>
                <p>
                  Discord is required for applying. Each role includes all required questions exactly as requested, and application status can be managed from the admin dashboard.
                </p>
                <div className="hero-actions">
                  <button className="button button-primary" onClick={handleDiscordConnect}>
                    {discordConnected ? 'Discord Connected' : 'Connect Discord'}
                  </button>
                  {hasAdminRole && (
                    <button className="button button-secondary" onClick={goToAdminPanel}>
                      Go to Admin Panel
                    </button>
                  )}
                </div>
                {warning && (
                  <div className="warning-box home-warning">{warning}</div>
                )}
                {discordConnected && (
                  <div className="discord-status">
                    <p>
                      <strong>Status:</strong> Connected
                    </p>
                    <p>
                      <strong>User ID:</strong> {discordUserId || 'Unknown'}
                    </p>
                    <p>
                      <strong>Roles:</strong> {discordRoles.length ? discordRoles.join(', ') : 'No roles returned'}
                    </p>
                    <p>
                      <strong>Admin access:</strong> {hasAdminRole ? 'Enabled' : 'Disabled'}
                    </p>
                  </div>
                )}
              </div>
              <div className="hero-cards">
                {applications.slice(0, 3).map((app) => (
                  <article key={app.key} className="mini-card">
                    <img src={app.cardImage} alt={app.title} />
                    <div>
                      <span className="chip">{app.badge}</span>
                      <h3>{app.title}</h3>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="status-panel">
              <div className="stat-card">
                <strong>{openCount}</strong>
                <span>Open applications</span>
              </div>
              <div className="stat-card">
                <strong>{closedCount}</strong>
                <span>Closed applications</span>
              </div>
              <div className="stat-card">
                <strong>{submissions.length}</strong>
                <span>Submissions received</span>
              </div>
            </section>

            <section className="applications-grid">
              {applications.map((app) => (
                <article key={app.key} className={appStatus[app.key] ? 'application-card' : 'application-card closed'}>
                  <img src={app.cardImage} alt={app.title} />
                  <div className="application-card-body">
                    <div className="card-header">
                      <div>
                        <span className="chip">{app.badge}</span>
                        <h3>{app.title}</h3>
                      </div>
                      <span className={appStatus[app.key] ? 'status-pill open' : 'status-pill closed'}>
                        {appStatus[app.key] ? 'Open' : 'Closed'}
                      </span>
                    </div>
                    <p>{app.intro}</p>
                    <ul className="requirements-list">
                      {app.requirements.map((requirement) => (
                        <li key={requirement}>{requirement}</li>
                      ))}
                    </ul>
                    <button
                      className="button button-primary"
                      onClick={() => openApplication(app.key)}
                      disabled={!appStatus[app.key] || !discordConnected}
                    >
                      {!appStatus[app.key]
                        ? 'Closed'
                        : !discordConnected
                        ? 'Connect Discord to apply'
                        : 'Apply now'}
                    </button>
                    {!appStatus[app.key] ? (
                      <p className="hint">This application is currently closed.</p>
                    ) : !discordConnected ? (
                      <p className="hint">Discord connection is required to apply.</p>
                    ) : null}
                  </div>
                </article>
              ))}
            </section>
          </>
        )}

        {page === 'form' && selectedApp && (
          <section className="form-panel">
            <div className="form-header">
              <div>
                <span className="eyebrow">{selectedApp.description}</span>
                <h2>{selectedApp.title} application</h2>
                <p>{selectedApp.intro}</p>
              </div>
              <div className="progress-pill">
                Step {currentStep + 1} / {selectedApp.sections.length}
              </div>
            </div>

            <div className="section-card">
              <div className="section-top">
                <div>
                  <span className="eyebrow">{currentSection?.title}</span>
                  <h3>{currentSection?.note}</h3>
                </div>
                {currentSection?.summary && <p className="section-summary">{currentSection.summary}</p>}
              </div>

              <div className="fields-grid">
                {currentSection?.fields.length === 0 && (
                  <div className="section-empty">
                    <p>This section is informational. Use the buttons below to continue.</p>
                  </div>
                )}
                {currentSection?.fields.map((field) => (
                  <label key={field.name} className="field-row">
                    <span>{field.label}</span>
                    {field.type === 'textarea' ? (
                      <textarea
                        value={answers[field.name] || ''}
                        onChange={(event) => handleAnswerChange(field.name, event.target.value)}
                      />
                    ) : field.type === 'radio' ? (
                      <div className="option-group">
                        {field.options.map((option) => (
                          <label key={option} className="option-item">
                            <input
                              type="radio"
                              name={field.name}
                              value={option}
                              checked={answers[field.name] === option}
                              onChange={(event) => handleAnswerChange(field.name, event.target.value)}
                            />
                            <span>{option}</span>
                          </label>
                        ))}
                      </div>
                    ) : field.type === 'scale' ? (
                      <div className="scale-grid">
                        {numericScale.map((value) => (
                          <label key={value} className="scale-item">
                            <input
                              type="radio"
                              name={field.name}
                              value={value}
                              checked={answers[field.name] === value}
                              onChange={(event) => handleAnswerChange(field.name, event.target.value)}
                            />
                            <span>{value}</span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={answers[field.name] || ''}
                        onChange={(event) => handleAnswerChange(field.name, event.target.value)}
                      />
                    )}
                  </label>
                ))}
              </div>

              {warning && <div className="warning-box">{warning}</div>}

              <div className="form-actions">
                <button className="button button-secondary" onClick={handlePrevious} disabled={currentStep === 0}>
                  Previous
                </button>
                <button className="button button-primary" onClick={handleNext}>
                  {currentStep === selectedApp.sections.length - 1 ? 'Submit application' : 'Next section'}
                </button>
              </div>
            </div>
          </section>
        )}

        {page === 'submitted' && selectedApp && (
          <section className="submission-panel">
            <div className="submission-card">
              <span className="eyebrow">Application complete</span>
              <h2>{selectedApp.title} submitted</h2>
              <p>Your application is now stored for admin review. You can return to the homepage to view other roles.</p>
              <button className="button button-primary" onClick={() => setPage('home')}>
                Return to applications
              </button>
            </div>
          </section>
        )}

        {page === 'admin' && (
          <section className="admin-panel">
            {!discordConnected || !discordRoles.includes(REQUIRED_ADMIN_ROLE) ? (
              <div className="submission-card">
                <span className="eyebrow">ADMIN ACCESS REQUIRED</span>
                <h2>Admin role not detected</h2>
                <p>
                  You must connect Discord and have the role <strong>{REQUIRED_ADMIN_ROLE}</strong> to access the admin panel.
                </p>
                <button className="button button-primary" onClick={handleDiscordConnect}>
                  Connect Discord
                </button>
              </div>
            ) : (
              <>
                <div className="admin-top">
              <div>
                <span className="eyebrow">ADMIN DASHBOARD</span>
                <h2>Review applications and control form availability.</h2>
                <p>This panel shows every submission and allows opening or closing any application instantly.</p>
              </div>
              <div className="admin-stats">
                <div>
                  <strong>{submissions.length}</strong>
                  <span>Total submissions</span>
                </div>
                <div>
                  <strong>{openCount}</strong>
                  <span>Open roles</span>
                </div>
                <div>
                  <strong>{closedCount}</strong>
                  <span>Closed roles</span>
                </div>
              </div>
            </div>

            <div className="admin-grid">
              {applications.map((app) => (
                <div key={app.key} className="admin-card">
                  <div>
                    <h3>{app.title}</h3>
                    <p>{app.description}</p>
                  </div>
                  <div className="admin-card-actions">
                    <button
                      className={appStatus[app.key] ? 'button button-primary' : 'button button-secondary'}
                      onClick={() => toggleAppStatus(app.key)}
                    >
                      {appStatus[app.key] ? 'Close application' : 'Open application'}
                    </button>
                    <span>{submissions.filter((item) => item.appKey === app.key).length} submissions</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="submission-filter">
              <div>
                <label>
                  Filter by role
                  <select value={filter} onChange={(event) => setFilter(event.target.value)}>
                    <option value="all">All submissions</option>
                    {applications.map((app) => (
                      <option key={app.key} value={app.key}>
                        {app.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div>
                <label>
                  Search by Discord ID
                  <input
                    type="text"
                    placeholder="Enter Discord ID..."
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                  />
                </label>
              </div>
            </div>

            <div className="submissions-list">
              {filteredSubmissions.length === 0 ? (
                <div className="empty-state">No submissions found for the selected filter.</div>
              ) : (
                filteredSubmissions.map((submission) => (
                  <div key={submission.id} className={viewingSubmissionId === submission.id ? 'submission-card admin-submission viewing' : 'submission-card admin-submission'}>
                    {viewingSubmissionId === submission.id ? (
                      <div className="result-form">
                        <h3>Application Decision</h3>
                        <div className="result-form-group">
                          <label>
                            Applicant Username
                            <input type="text" value={submission.answers.discordUsername || submission.answers.username || ''} disabled />
                          </label>
                        </div>
                        <div className="result-form-group">
                          <label>
                            Discord ID
                            <input type="text" value={submission.answers.discordId || ''} disabled />
                          </label>
                        </div>
                        <div className="result-form-group">
                          <label>
                            Result
                            <select value={resultData.result} onChange={(e) => setResultData({ ...resultData, result: e.target.value })}>
                              <option value="Accepted">Accepted</option>
                              <option value="Failed">Failed</option>
                            </select>
                          </label>
                        </div>
                        <div className="result-form-group">
                          <label>
                            Reason
                            <textarea 
                              value={resultData.reason} 
                              onChange={(e) => setResultData({ ...resultData, reason: e.target.value })}
                              placeholder="Enter reason for decision..."
                            />
                          </label>
                        </div>
                        <div className="result-form-group">
                          <label>
                            Issued By
                            <input type="text" value={discordUsername || discordUserId || 'Unknown'} disabled />
                          </label>
                        </div>
                        <div className="result-form-actions">
                          <button 
                            className="button button-primary"
                            onClick={() => submitApplicationResult(submission.id)}
                          >
                            Submit Decision
                          </button>
                          <button 
                            className="button button-secondary"
                            onClick={() => setViewingSubmissionId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="submission-meta">
                          <div>
                            <strong>{submission.title}</strong>
                            <p>{new Date(submission.timestamp).toLocaleString()}</p>
                            <p>Discord ID: {submission.answers.discordId || 'Unknown'}</p>
                          </div>
                          <div className="submission-actions">
                            <span className={appStatus[submission.appKey] ? 'status-pill open' : 'status-pill closed'}>
                              {appStatus[submission.appKey] ? 'Open' : 'Closed'}
                            </span>
                            <button 
                              className="button button-primary"
                              onClick={() => setViewingSubmissionId(submission.id)}
                            >
                              Review & Decide
                            </button>
                          </div>
                        </div>
                        <div className="submission-answers">
                          {Object.entries(submission.answers).map(([fieldName, value]) => (
                            <div key={fieldName} className="answer-row">
                              <strong>{formatFieldName(fieldName)}</strong>
                              <span>{value}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="finished-section">
              <h3>Finished Applications</h3>
              {finishedSubmissions.length === 0 ? (
                <div className="empty-state">No finished submissions yet.</div>
              ) : (
                <div className="finished-submissions">
                  {finishedSubmissions.map((submission) => (
                    <div key={submission.id} className="finished-item">
                      <div className="finished-header">
                        <div>
                          <strong>{submission.title || submission.applicantUsername}</strong>
                          <p>Submitted: {new Date(submission.timestamp).toLocaleString()}</p>
                        </div>
                        <div className="finished-meta">
                          <span className={submission.result === 'Accepted' ? 'result-badge accepted' : 'result-badge failed'}>
                            {submission.result || 'Pending'}
                          </span>
                        </div>
                      </div>
                      <div className="finished-details">
                        <p><strong>Username:</strong> {submission.applicantUsername || submission.answers?.discordUsername || 'Unknown'}</p>
                        <p><strong>Discord ID:</strong> {submission.applicantId || submission.answers?.discordId || 'Unknown'}</p>
                        <p><strong>Issued By:</strong> {submission.issuedBy || 'Unknown'}</p>
                        {submission.reason && <p><strong>Reason:</strong> {submission.reason}</p>}
                      </div>
                      <button 
                        className="button button-secondary"
                        onClick={() => {
                          // Show the application details
                          setViewingSubmissionId(`finished-${submission.id}`)
                        }}
                      >
                        View Application
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
          )}
          </section>
        )}
      </main>
    </div>
  )
}

export default App
