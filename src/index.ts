import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App({
  token: process.env.SLACK_BOT_TOKEN!,
  signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

const englishToArabic: Record<string, string> = {
  q: "ض", w: "ص", e: "ث", r: "ق", t: "ف", y: "غ", u: "ع", i: "ه", o: "خ", p: "ح",
  a: "ش", s: "س", d: "ي", f: "ب", g: "ل", h: "ا", j: "ت", k: "ن", l: "م",
  z: "ئ", x: "ء", c: "ؤ", v: "ر", b: "ﻻ", n: "ى", m: "ة",
};

const arabicToEnglish = Object.fromEntries(
  Object.entries(englishToArabic).map(([english, arabic]) => [arabic, english]),
);

const convertLayout = (text: string) => {
  const isArabic = /[\u0600-\u06ff]/.test(text);
  const mapping = isArabic ? arabicToEnglish : englishToArabic;

  return [...text]
    .map((character) => mapping[character] ?? mapping[character.toLowerCase()] ?? character)
    .join("");
};

const startApp = async () => {
  app.event("member_joined_channel", async ({ event, say }) => {
    if (event.channel === process.env.CHANNEL_ID) {
      await say(`HELL YEAH WELCOME ABOARDDDDD, <@${event.user}>!`);
    }
  });

  app.command("/flip", async ({ command, ack, respond }) => {
    await ack();
    let text = command.text.trim();
    const makePublic = /(?:^|\s)pub$/.test(text);

    if (makePublic) {
      text = text.replace(/(?:^|\s)pub$/, "").trim();
    }

    let output: string;

    if (!text) {
      output = "Use `/flip text` to reverse each word or `/flip layout text` to switch keyboard layouts.";
    } else if (text === "layout" || text.startsWith("layout ")) {
      const layoutText = text.slice("layout".length).trim();
      output =
        layoutText
          ? convertLayout(layoutText)
          : "Add text after `layout` to switch keyboard layouts.";
    } else {
      output = text
        .split(" ")
        .map((word) => [...word].reverse().join(""))
        .join(" ");
    }

    await respond({
      text: output,
      response_type: makePublic ? "in_channel" : "ephemeral",
    });
  });

  await app.start(process.env.PORT || 3000);
  app.logger.info("Bolt app is running!");
};

startApp();
