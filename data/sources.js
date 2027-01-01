// The 4 verified, permissively licensed datasets used to tune persona packs.
// Original Amour prompts stay as the base; these only tune tone/rhythm.
export const SOURCES = [
  {
    id: 'bluestrikeai-hinglish',
    name: 'Bluestrikeai/Conversational-Hinglish',
    platform: 'Hugging Face',
    license: 'Apache-2.0',
    url: 'https://huggingface.co/datasets/Bluestrikeai/Conversational-Hinglish',
    folder: 'data/raw/bluestrikeai-hinglish',
    personas: ['girlfriend', 'boyfriend', 'bestfriend'],
    role: 'Hinglish conversational rhythm, greetings, fillers',
  },
  {
    id: 'aditi-syn-v1',
    name: 'manishiitg/aditi-syn-v1',
    platform: 'Hugging Face',
    license: 'Apache-2.0',
    url: 'https://huggingface.co/datasets/manishiitg/aditi-syn-v1',
    folder: 'data/raw/aditi-syn-v1',
    personas: ['girlfriend'],
    role: 'Warm, cute Hinglish phrasing (SFW filtered)',
  },
  {
    id: 'hinglish-everyday-1m',
    name: 'Abhishekcr448/Hinglish-Everyday-Conversations-1M',
    platform: 'Hugging Face',
    license: 'MIT',
    url: 'https://huggingface.co/datasets/Abhishekcr448/Hinglish-Everyday-Conversations-1M',
    folder: 'data/raw/hinglish-everyday-1m',
    personas: ['bestfriend', 'boyfriend'],
    role: 'Everyday Hinglish chat patterns and friendly banter',
  },
  {
    id: 'siddiki-conversation',
    name: 'siddikisahil47/conversation',
    platform: 'Kaggle',
    license: 'Apache-2.0',
    url: 'https://www.kaggle.com/datasets/siddikisahil47/conversation',
    folder: 'data/raw/siddiki-conversation',
    personas: ['boyfriend', 'bestfriend'],
    role: 'Supportive, natural conversation flow',
  },
];
