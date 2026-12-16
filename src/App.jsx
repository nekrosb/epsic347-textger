import { useRef, useState } from 'react';
const ENGLISH_CORPUS = `
Morning arrives quietly, and the city slowly wakes behind the windows.
On the old street, the wind turns the leaves and carries the scent of rain.
I walk without hurry toward the roads where unfamiliar places meet new stories.
Sometimes it is enough to stop and notice the light on a wall and the music in the air.
In a small cafe by the station, someone reads a book while someone else writes down a thought.
Evening settles over the rooftops, and the streetlights come on one by one.
We often look far away for answers, though the important words are already close.
Beyond the river, a forest waits with winding paths, soft sounds, and quiet voices.
On the table lie a map, a few pencils, and a ticket to a place I have always wanted to see.
Every meeting leaves a trace, and every new day opens another page.
The sun touches the water, clouds drift above the town, and time seems to slow down.
I collect ordinary moments: late conversations, warm tea, and stories that make us laugh.
There is always room in this wide world for a small surprise.
At night the streets grow calmer, and thoughts begin to settle into a clearer shape.
The quiet courtyard keeps its secrets: an old bench, a tall tree, and a light in one window.
A journey begins not with a road, but with the wish to see something in a new way.
`;

const NICKNAME_WORDS = {
  Soft: {
    first: [
      'quiet', 'moonlit', 'gentle', 'sleepy', 'northern', 'minty', 'cloudy', 'bright',
      'velvet', 'mellow', 'silver', 'misty', 'honey', 'soft', 'little', 'golden',
    ],
    second: [
      'cat', 'breeze', 'lily', 'whale', 'moon', 'leaf', 'tea', 'whisper',
      'lantern', 'meadow', 'pebble', 'fern', 'sparrow', 'acorn', 'tide', 'willow',
    ],
  },
  Gamer: {
    first: [
      'pixel', 'swift', 'cosmic', 'wild', 'steel', 'shadow', 'rogue', 'epic',
      'turbo', 'neon', 'electric', 'stealthy', 'frost', 'blazing', 'hyper', 'arcade',
    ],
    second: [
      'ranger', 'dragon', 'ninja', 'boss', 'phantom', 'wolf', 'mage', 'bot',
      'striker', 'sentinel', 'raider', 'vanguard', 'glitch', 'sniper', 'titan', 'pilot',
    ],
  },
  Fantasy: {
    first: [
      'ancient', 'amber', 'wdusky', 'woodland', 'scarlet', 'starry', 'winged', 'wise',
      'emerald', 'moonlit', 'gilded', 'enchanted', 'mystic', 'crystal', 'hidden', 'stormborn',
    ],
    second: [
      'elf', 'griffin', 'druid', 'phoenix', 'keeper', 'raven', 'wizard', 'unicorn',
      'sorcerer', 'sentinel', 'wyvern', 'oracle', 'knight', 'sprite', 'alchemist', 'dragon',
    ],
  },
  Short: {
    first: [
      'neo', 'luna', 'mira', 'nox', 'lumi', 'kira', 'sora', 'vex',
      'zeno', 'aria', 'nova', 'cyra', 'echo', 'rune', 'juno', 'axel',
    ],
    second: [
      'fox', 'ray', 'sky', 'wave', 'byte', 'moss', 'star', 'bird',
      'ash', 'orb', 'finch', 'spark', 'flux', 'bloom', 'tide', 'kite',
    ],
  },
};

const TEXT_LENGTHS = {
  Short: 2,
  Medium: 4,
  Long: 6,
};

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }
  return items;
}

function makeNicknames(style, keyword, usedNicknames) {
  const { first, second } = NICKNAME_WORDS[style];
  const keywordPart = keyword.trim().replace(/[^a-z]/gi, '').toLowerCase();
  const candidates = first.flatMap((prefix) =>
    second.map((suffix) => {
      const parts = keywordPart ? [prefix, keywordPart, suffix] : [prefix, suffix];
      return parts.map((part) => part[0].toUpperCase() + part.slice(1)).join('');
    }),
  );
  const available = shuffle([...new Set(candidates)].filter((name) => !usedNicknames.has(name)));
  const names = available.slice(0, 5);
  names.forEach((name) => usedNicknames.add(name));
  return names;
}

async function generateText(length) {
  const { RiTa } = await import('rita');
  const model = RiTa.markov(3);
  model.addText(ENGLISH_CORPUS);
  return [...new Set(model.generate({ numSentences: TEXT_LENGTHS[length] }))].join(' ');
}

function App() {
  const [mode, setMode] = useState('text');
  const [length, setLength] = useState('Medium');
  const [style, setStyle] = useState('Soft');
  const [nickKeyword, setNickKeyword] = useState('');
  const usedNicknames = useRef(new Set());
  const [result, setResult] = useState('');
  const [nicknames, setNicknames] = useState([]);
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState('');

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setResult('');
    setNicknames([]);
    setGenerationError('');
    setCopied(false);
  };

  const generate = async () => {
    setCopied(false);
    setGenerationError('');
    if (mode === 'text') {
      setIsGenerating(true);
      try {
        setResult(await generateText(length));
      } catch (error) {
        console.error('Could not generate text:', error);
        setGenerationError('Could not generate text. Please try again.');
      } finally {
        setIsGenerating(false);
      }
      setNicknames([]);
    } else {
      const nextNicknames = makeNicknames(style, nickKeyword, usedNicknames.current);
      setNicknames(nextNicknames);
      setResult('');
      if (nextNicknames.length === 0) {
        setGenerationError('No new names remain for this style and word. Try another style or word.');
      }
    }
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch (error) {
      console.error('Could not copy result:', error);
    }
  };

  const hasResult = result || nicknames.length > 0;

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Word — home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span>word</span>
        </a>
        <div className="topbar-note">
          <span className="environment-badge">
            {import.meta.env.MODE === 'development' ? 'DEV' : 'PROD'}
          </span>
          <span className="status-dot" />
          No AI
        </div>
      </header>

      <main>
        <section className="intro">
          <p className="eyebrow">A small word workshop</p>
          <h1>
            When words
            <br />
            go missing<span className="title-period">.</span>
          </h1>
          <p className="intro-copy">
            Make texts and nicknames with simple algorithms.
            <br className="desktop-break" /> No AI — just a little randomness.
          </p>
        </section>

        <section className="generator" aria-label="Generator">
          <div className="generator-main">
            <div className="mode-tabs" role="tablist" aria-label="Choose what to generate">
              <button
                className={`mode-tab ${mode === 'text' ? 'active' : ''}`}
                onClick={() => changeMode('text')}
                role="tab"
                aria-selected={mode === 'text'}
              >
                <TextIcon />
                Text
              </button>
              <button
                className={`mode-tab ${mode === 'nicknames' ? 'active' : ''}`}
                onClick={() => changeMode('nicknames')}
                role="tab"
                aria-selected={mode === 'nicknames'}
              >
                <SparkIcon />
                Nicknames
              </button>
            </div>

            <div className="workspace">
              <div className="controls">
                {mode === 'text' ? (
                  <>
                    <p className="field-label">Generated text</p>
                    <p className="control-description">
                      Built from an English sample corpus, not custom prompts.
                    </p>
                    <fieldset className="option-group">
                      <legend>Text length</legend>
                      <div className="choice-row">
                        {Object.keys(TEXT_LENGTHS).map((option) => (
                          <button
                            key={option}
                            className={`choice ${length === option ? 'selected' : ''}`}
                            onClick={() => setLength(option)}
                            type="button"
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  </>
                ) : (
                  <>
                    <label className="field-label" htmlFor="nickname-keyword">
                      Add a word
                    </label>
                    <input
                      id="nickname-keyword"
                      className="text-input"
                      placeholder="For example, fox"
                      value={nickKeyword}
                      onChange={(event) => setNickKeyword(event.target.value)}
                    />
                    <fieldset className="option-group">
                      <legend>Style</legend>
                      <div className="choice-row style-choices">
                        {Object.keys(NICKNAME_WORDS).map((option) => (
                          <button
                            key={option}
                            className={`choice ${style === option ? 'selected' : ''}`}
                            onClick={() => setStyle(option)}
                            type="button"
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  </>
                )}

                <button
                  className="generate-button"
                  onClick={generate}
                  type="button"
                  disabled={isGenerating}
                >
                  <span>
                    {isGenerating ? 'Generating text…' : hasResult ? 'Generate again' : 'Generate'}
                  </span>
                  <ArrowIcon />
                </button>
                <p className="local-note">
                  <LockIcon />
                  Runs right in your browser
                </p>
              </div>

              <div className="result-panel" aria-live="polite">
                <div className="result-heading">
                  <span>Result</span>
                  {hasResult && (
                    <button
                      className="copy-button"
                      onClick={() => copyText(mode === 'text' ? result : nicknames.join('\n'))}
                      type="button"
                    >
                      <CopyIcon />
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  )}
                </div>

                {generationError ? (
                  <p className="error-message" role="alert">{generationError}</p>
                ) : result ? (
                  <p className="generated-text">{result}</p>
                ) : nicknames.length > 0 ? (
                  <ul className="nickname-list">
                    {nicknames.map((nickname, index) => (
                      <li key={`${nickname}-${index}`}>
                        <span>{nickname}</span>
                        <button
                          className="single-copy"
                          onClick={() => copyText(nickname)}
                          type="button"
                          aria-label={`Copy ${nickname}`}
                        >
                          <CopyIcon />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="empty-state">
                    <span className="empty-icon" aria-hidden="true">✳</span>
                    <p>Your inspiration<br />starts here</p>
                    <span className="empty-hint">Choose your settings and hit generate</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <footer className="footer">
          <span>Words find their way.</span>
          <span className="footer-credit">Made with curiosity <span aria-hidden="true">↗</span></span>
        </footer>
      </main>
    </div>
  );
}

function TextIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 5.5h12M4 10h12M4 14.5h7" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="m10 2 1.8 5.7L17 10l-5.2 2.3L10 18l-1.8-5.7L3 10l5.2-2.3L10 2Z" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10h11m-4-4 4 4-4 4" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="7" y="7" width="9" height="10" rx="1.5" />
      <path d="M13 7V5.5A1.5 1.5 0 0 0 11.5 4h-6A1.5 1.5 0 0 0 4 5.5v7A1.5 1.5 0 0 0 5.5 14H7" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <rect x="3" y="7" width="10" height="7" rx="1.5" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
    </svg>
  );
}

export default App;
