import { inngest } from "@/lib/Inngest/client";
import { NEWS_SUMMARY_EMAIL_PROMPT, PERSONALIZED_WELCOME_EMAIL_PROMPT } from "./prompts";
import { sendWelcomeEmail, summarizeNews } from "../NodeMailer";
import { getAllUsersForNewsEmail } from "../Actions/user.actions";
import { getNews } from "../Actions/finnhub.actions";
import { getWatchlistSymbolsByEmail } from "../Actions/watchlist.actions";
import { formatDateToday } from "../utils";

export const SendSignupEmail = inngest.createFunction(
  { id: "sign-up-email", triggers: [{ event: "/app/user.created" }] },
  async ({ event, step }) => {
    const userProfile = `
            - Country: ${event.data.country}
            - Investment Goals: ${event.data.investmentGoals}
            - Risk Tolerance: ${event.data.riskTolerance}
            - Preferred Industry: ${event.data.preferredIndustry}
        `;

    const prompt = PERSONALIZED_WELCOME_EMAIL_PROMPT.replace(
      "{{userProfile}}",
      userProfile,
    );

    const response = await step.ai.infer("generate-welcome-intro", {
      model: step.ai.models.gemini({ model: "gemini-3.5-flash-lite" }),
      body: {
        contents: [
          {
            role: "user",
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      },
    });

    await step.run("send-welcome-email", async () => {
      const part = response?.candidates?.[0]?.content?.parts?.[0];
      const introText =
        (part && "text" in part ? part.text : null) ||
        "Thanks for joining findash. You now have the tools to track markets and make smarter moves.";
      const {
        data: { email, name },
      } = event;
      return await sendWelcomeEmail({
        email,
        name,
        intro: introText,
      });
    });
    return {
      success: true,
      message: "Welcome Email Sent Successfully",
    };
  },
);

export const SendDailyNewsSummary = inngest.createFunction({
  id: "daily-news-summary",
  triggers: [{ event: "/app/send.daily.news" }, { cron: "0 12 * * *" }],
  },
  async ({ step }) => {
    const users = await step.run("get-all-users", getAllUsersForNewsEmail);
    if (!users || users?.length === 0) return { success: false, message: "No Users Found For News Email"  };
     const results = await step.run(
      "fetch-user-news",
      async () => {
        const perUser: Array<{ user: any; articles: MarketNewsArticle[] }> = [];

        for (const user of users) {
          try {
            const symbols =
              await getWatchlistSymbolsByEmail(user.email);

            let articles: any = await getNews(
              symbols
            );

            articles = (articles || []).slice(0, 6);
            console.log(`Fetched ${articles.length} articles for ${user.email} is ${articles}`);
            if (!articles || articles.length === 0) {
              articles = await getNews();
              articles = (articles || []).slice(0, 6);
            }
            perUser.push({ user, articles });
          } catch (error) {
            console.error(
              `Failed to fetch news for ${user.email}:`,
              error
            );
            perUser.push({ user, articles: [] });
          }
        }
        return perUser;
      }
    );
    const userNewsSummaries: { user: User; newsContent: string | null }[] = [];
    for (const { user, articles } of results) {
      try {
        const prompt = NEWS_SUMMARY_EMAIL_PROMPT.replace("{{ newsData }}", JSON.stringify(articles, null, 2));
        const response = await step.ai.infer(`summarize-news-${user.email}`, {
          model: step.ai.models.gemini({ model: "gemini-3.5-flash-lite" }),
          body: {
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: prompt
                  }
                ]
              }
            ]
          }
        });
        const part = response?.candidates?.[0]?.content?.parts?.[0];
        const newsContent = (part && "text" in part ? part.text : null) || "No Market News.";
        userNewsSummaries.push({ user, newsContent });
      } catch (e) {
        console.log("Error generating news summary for user", user.email, e);
        userNewsSummaries.push({ user, newsContent: null });
      }
    }
    await step.run("send-news-emails", async () => {
      await Promise.all(
        userNewsSummaries.map(async ({ user, newsContent }) => {
          if (!newsContent) return false;
          return await summarizeNews({ email: user.email, date: formatDateToday, newsContent })
        })
      )
    });
    return { success: true, message: "Daily News Summary Sent Successfully" };
  }  
);
