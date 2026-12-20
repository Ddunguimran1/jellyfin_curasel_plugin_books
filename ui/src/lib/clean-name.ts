// Turns raw Jellyfin book names (often file names) into title, subtitle and author.

// Titles a rule can't fix: tidied name -> [title, subtitle, author]
const OVERRIDES: Record<string, [string, string, string]> = {
  "The-Courage-to-be-Disliked-How-to-Change-Your-Life-and-Achieve-Real-Happiness-by-Ichiro-Kishimi-Fumitake-Koga-z-lib.org .epub": ["The Courage to Be Disliked", "How to Change Your Life and Achieve Real Happiness", "Ichiro Kishimi & Fumitake Koga"],
  "The courage of being disliked": ["The Courage to Be Disliked", "", "Ichiro Kishimi"],
  "The+48+Laws+Of+Power": ["The 48 Laws of Power", "", "Robert Greene"],
  "48 laws of powers": ["The 48 Laws of Power", "", "Robert Greene"],
  "reclaim-your-heart-yasmin-mogahed": ["Reclaim Your Heart", "", "Yasmin Mogahed"],
  "prayers-of-the-pious": ["Prayers of the Pious", "", ""],
  "Meadows-2008.-Thinking-in-Systems": ["Thinking in Systems", "", "Donella H Meadows"],
  "Durant Will - The Lessons of History": ["The Lessons of History", "", "Will Durant"],
  "Eat That Frog Get More of the Important Things Done": ["Eat That Frog", "Get More of the Important Things Done Today", "Brian Tracy"],
  "The psychological of money Indonesian Edition": ["The Psychology of Money", "Indonesian edition", "Morgan Housel"],
  "Emotional Intelligence 20": ["Emotional Intelligence 2.0", "", "Travis Bradberry"],
  "The Psychopath Test A Journey Through the": ["The Psychopath Test", "A Journey Through the Madness Industry", "Jon Ronson"],
  "The Gift of Fear Survival Signals that Pr": ["The Gift of Fear", "Survival Signals That Protect Us from Violence", "Gavin de Becker"],
  "The Game Penetrating the Secret Society o": ["The Game", "Penetrating the Secret Society of Pickup Artists", "Neil Strauss"],
  "The 7 Habits of Highly Effective People Pe": ["The 7 Habits of Highly Effective People", "", "Stephen R Covey"],
  "Resilience HBR Emotional Intelligence Ser": ["Resilience", "HBR Emotional Intelligence Series", "Harvard Business Review"],
  "Predictably Irrational The Hidden Forces": ["Predictably Irrational", "The Hidden Forces That Shape Our Decisions", "Dan Ariely"],
  "Pre-Suasion A Revolutionary Way to Influe": ["Pre-Suasion", "A Revolutionary Way to Influence and Persuade", "Robert Cialdini"],
  "Poor Charlies Almanack The Wit and Wisdo": ["Poor Charlie's Almanack", "The Wit and Wisdom of Charles T. Munger", "Charles T Munger"],
  "Nonviolent Communication A Language of Li": ["Nonviolent Communication", "A Language of Life", "Marshall B Rosenberg"],
  "Never Split the Difference Negotiating as": ["Never Split the Difference", "Negotiating as if Your Life Depended on It", "Chris Voss"],
  "Mindset The New Psychology of Success Up": ["Mindset", "The New Psychology of Success", "Carol S Dweck"],
  "Factfulness Ten Reasons Were Wrong About": ["Factfulness", "Ten Reasons We're Wrong About the World", "Hans Rosling"],
  "Becoming Supernatural How Common People A": ["Becoming Supernatural", "How Common People Are Doing the Uncommon", "Dr Joe Dispenza"],
  "Mans Search for Meaning": ["Man's Search for Meaning", "", "Viktor Frankl"],
  "In Sheeps Clothing": ["In Sheep's Clothing", "", "George K Simon"],
  "Alchemy of happiness": ["The Alchemy of Happiness", "", "Al-Ghazali"],
  "happiness": ["Happiness", "", ""],
}
// "Main Title Subtitle..." -> split after these known main titles
const SPLITS = ["Thinking in Systems", "Sapiens", "Range", "The Body Keeps the Score", "American Predator", "I Will Teach You to Be Rich", "Influence"]
const EDITION = /\s+(Rev Ed|German Edition|Indonesian Edition|English|Expanded Edition|3rd Edition|Workbook)$/i
const SMALL = new Set(["a", "an", "the", "of", "to", "in", "and", "or", "for", "with", "by", "on"])

const tidy = (s: string) => s.replace(/_/g, " ").replace(/\s+/g, " ").trim()
const cap = (x: string) => x.slice(0, 1).toUpperCase() + x.slice(1)

export function titleCase(s: string) {
  const w = s.split(/\s+/).filter(Boolean)
  // leave properly cased text alone; fix all-caps and mostly-lowercase names
  const lowerWords = w.filter((x) => /^\p{Ll}/u.test(x) && !SMALL.has(x.toLowerCase())).length
  if (s !== s.toUpperCase() && lowerWords === 0) return s
  return s.toLowerCase().split(/\s+/).filter(Boolean).map((x, i) => (i && SMALL.has(x) ? x : cap(x))).join(" ")
}

export function cleanName(name: string): [title: string, subtitle: string, author: string] {
  const raw = name.replace(/^_?OceanofPDF\.com_?/, "")
  const cut = raw.indexOf("_-_")
  let title = tidy(cut < 0 ? raw : raw.slice(0, cut))
  let author = tidy(cut < 0 ? "" : raw.slice(cut + 3))
  if (title in OVERRIDES) return OVERRIDES[title]
  author = titleCase(author.replace(/\s*\(\d+\)$/, ""))
  let sub = ""
  const edition = EDITION.exec(title)
  if (edition) {
    title = title.slice(0, edition.index)
    sub = edition[1].replace("Rev Ed", "Revised edition")
  }
  for (const main of SPLITS) {
    if (title.toLowerCase().startsWith(main.toLowerCase() + " ")) {
      sub = title.slice(main.length + 1)
      title = main
      break
    }
  }
  return [titleCase(title), sub, author]
}
