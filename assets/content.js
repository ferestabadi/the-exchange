/*
  THE EXCHANGE — site content
  ---------------------------------------------------------------
  This is the ONE file that holds the words on the website.
  All five design concepts read from here, so editing this file
  changes every design at once.

  Everything below is SAMPLE content for the pitch. Replace it
  with real pieces once the first issue is ready.

  To add a piece: copy one { ... } block inside "items", paste it,
  and change the text. Keep the commas between blocks.
*/
window.EXCHANGE = {
  name: "The Exchange",
  publisher: "IBA, University of Dhaka",
  tagline: "Ideas traded between the IBA community, its students, and its alumni.",
  intro:
    "The Exchange is a magazine of the IBA community at the University of Dhaka. " +
    "Students and alumni write essays, record conversations, shoot photographs, and argue in good faith " +
    "about business, work, the country, and the lives we build around them. " +
    "Each issue is a trade: what the classroom knows, in return for what the world has taught.",
  about: [
    "The Exchange is a student-run magazine and archive for current students and alumni of the Institute of Business Administration, University of Dhaka.",
    "It publishes essays, interviews, video, podcasts, and visual work. Anyone in the IBA community can submit.",
    "Edited by students, with faculty guidance."
  ],
  editors: [
    { role: "Faculty advisor", name: "Professor — name TBC" },
    { role: "Editors", name: "Student editors — names TBC" }
  ],
  contact: "exchange@example.com",

  // Paste the Google Form link here once it exists.
  // Leave it as "" to show "Form opens soon".
  submitFormUrl: "",

  issue: { number: 1, season: "Spring 2027", title: "First Trades" },

  items: [
    {
      id: "what-an-exchange-is-for",
      type: "Essay",
      title: "What an Exchange Is For",
      dek: "A school is a market for ideas. The question is what each side brings to the table.",
      author: "Editorial Board",
      cohort: "",
      date: "2027-03-01",
      length: "9 min read",
      tone: "#d9d3c4",
      featured: true
    },
    {
      id: "the-case-against-the-five-year-plan",
      type: "Essay",
      title: "The Case Against the Five-Year Plan",
      dek: "Every career talk asks where you see yourself. A better question is what you are willing to be wrong about.",
      author: "Nadia Rahman",
      cohort: "BBA 28",
      date: "2027-02-22",
      length: "12 min read",
      tone: "#cfd3cb",
      featured: true
    },
    {
      id: "ledgers-of-old-dhaka",
      type: "Photo essay",
      title: "Ledgers of Old Dhaka",
      dek: "Hand-kept account books in Shankhari Bazar, and the families who still balance them by lamp.",
      author: "Tahsin Karim",
      cohort: "MBA 61",
      date: "2027-02-15",
      length: "24 photographs",
      tone: "#c9bfae",
      featured: true
    },
    {
      id: "office-hours-ep-1",
      type: "Podcast",
      title: "Office Hours, Ep. 1: On Leaving and Coming Back",
      dek: "Three alumni who left Bangladesh for work abroad, and why two of them returned.",
      author: "Office Hours",
      cohort: "",
      date: "2027-02-10",
      length: "48 min",
      tone: "#d4cdbf",
      featured: false
    },
    {
      id: "a-conversation-on-first-jobs",
      type: "Interview",
      title: "Nobody Tells You About the Second Year",
      dek: "An alumna, ten years into consulting, on the gap between the first job and the first real decision.",
      author: "Interview by Arif Hossain",
      cohort: "BBA 27",
      date: "2027-02-03",
      length: "15 min read",
      tone: "#dcd6ca",
      featured: false
    },
    {
      id: "case-competition-film",
      type: "Video",
      title: "Seventy-Two Hours: Inside a Case Competition",
      dek: "A short documentary following one team from brief to final presentation.",
      author: "Samira Chowdhury",
      cohort: "BBA 29",
      date: "2027-01-27",
      length: "14 min",
      tone: "#c6c9c2",
      featured: false
    },
    {
      id: "the-tong-economy",
      type: "Essay",
      title: "The Tong Economy",
      dek: "What a roadside tea stall teaches about margins, credit, and trust that a textbook never will.",
      author: "Rafiul Islam",
      cohort: "BBA 30",
      date: "2027-01-20",
      length: "7 min read",
      tone: "#d6cfc0",
      featured: false
    },
    {
      id: "letters-to-a-first-year",
      type: "Letters",
      title: "Letters to a First-Year",
      dek: "Alumni from six decades write one page each to the student they used to be.",
      author: "Various alumni",
      cohort: "",
      date: "2027-01-12",
      length: "6 letters",
      tone: "#e0dacd",
      featured: false
    },
    {
      id: "on-family-business",
      type: "Opinion",
      title: "Inheriting the Shop",
      dek: "Family firms run most of the economy. Business schools still teach as if they don't exist.",
      author: "Mehreen Akter",
      cohort: "MBA 62",
      date: "2027-01-05",
      length: "6 min read",
      tone: "#cdc6b6",
      featured: false
    }
  ],

  // The sample article shown when a reader opens a piece.
  sampleBody: [
    "Every school is a kind of market. Students bring time, attention, and a willingness to be changed. Teachers bring frameworks and the patience to watch those frameworks fail in useful ways. Alumni bring the one thing neither side has: evidence of what happened next.",
    "For most of its history, that last exchange has happened in private. A senior meets a junior for tea. A former student writes back to a professor. A batch reunion turns, late at night, into an honest conversation about what the degree did and did not prepare anyone for. These are some of the most valuable conversations an institution produces, and almost none of them are written down.",
    "The Exchange exists to write them down.",
    "We want essays that argue, not summarise. Interviews that ask the second question. Photographs of the places where business actually happens, which are rarely the places on the brochure. Podcasts long enough to get past the polite part.",
    "We are not interested in announcements, achievements, or congratulations. There are other places for those. We are interested in what people in this community have learned, and what they are still trying to work out.",
    "If you have something to trade, send it in."
  ]
};
