const DEFAULT_REPLY =
  "Δεν έχω έτοιμη απάντηση για αυτό. Άνοιξε ένα ticket στο Aether Discord για να σε βοηθήσει η ομάδα.";

const intents = [
  {
    keywords: [
      "download",
      "downloads",
      "release",
      "κατεβασω",
      "κατεβασμα",
      "ληψη",
      "κυκλοφορια"
    ],
    reply:
      "Το Aether Client δεν έχει public release ακόμα. Παρακολούθησε το downloads channel για επίσημες ενημερώσεις."
  },
  {
    keywords: [
      "ποιος το εφτιαξε",
      "ποιος εφτιαξε",
      "δημιουργος",
      "ιδιοκτητης",
      "who made",
      "who created",
      "creator",
      "owner",
      "developer"
    ],
    reply:
      "Το Aether Client δημιουργήθηκε από τον ItsRaphaelakosYT και την Aether Studios."
  },
  {
    keywords: [
      "beta",
      "under development",
      "development",
      "δοκιμαστικ",
      "αναπτυξ"
    ],
    reply:
      "Το Aether Client είναι ακόμη under development. Νέα για beta testing θα ανακοινωθούν επίσημα στο Discord."
  }
];

function normalizeText(value) {
  return value
    .toLocaleLowerCase("el-GR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getAetherReply(message, options = {}) {
  const normalizedMessage = normalizeText(message);

  for (const intent of intents) {
    if (intent.keywords.some((keyword) => normalizedMessage.includes(keyword))) {
      return intent.reply;
    }
  }

  const asksForDiscord = [
    "discord",
    "invite",
    "server",
    "προσκληση",
    "διακομιστη"
  ].some((keyword) => normalizedMessage.includes(keyword));

  if (asksForDiscord) {
    if (options.discordInvite) {
      return `Το official Aether Discord είναι: ${options.discordInvite}`;
    }

    return "Το official Discord invite δεν έχει ρυθμιστεί ακόμη. Άνοιξε ένα ticket για βοήθεια.";
  }

  return DEFAULT_REPLY;
}

module.exports = {
  getAetherReply
};
