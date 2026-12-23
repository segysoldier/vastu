export const services=[
 ["Scientific Vaastu","Review rooms using traditional directions","Understand what already works well","Consider orientation alongside everyday room use"],
 ["Vaastu Interiors","Combine interior design with Vaastu","Compare layouts before moving furniture","Adds direction to style and function"],
 ["Astrology","Explore a traditional birth chart","Reflect on a specific life question","Goes beyond a daily horoscope"],
 ["Numerology","Explore numbers in names and dates","Discuss patterns you find meaningful","Focuses on numbers, unlike astrology"],
 ["Watch Numerology","Explore your watch through numerology","Understand the reasoning behind choices","Focuses on watches, beyond general numerology"],
 ["Phone Number Numerology","Explore your phone number’s digits","Learn how practitioners interpret patterns","Examines phone digits alongside personal numbers"],
 ["Tarot Reading","Explore a question through cards","Consider another perspective on choices","Uses card imagery instead of charts"],
 ["Switchwords Magick","Explore a traditional word practice","Choose a phrase for reflection","Uses words instead of numbers"],
 ["Angel Reading","Explore spiritual guidance through angel imagery","Make space for personal reflection","Centres on angels and their symbolism"]
];
export const areas=[
 ["Home","Found a flat you love but unsure about the layout?","Tell us which room gives you pause. We’ll talk through what you like and what you could adjust before you move."],
 ["Business","Opening a shop and unsure where to put the counter?","Walk us through a customer’s first steps. We’ll discuss the entrance, the counter and how your team uses the space."],
 ["Family","Does everyone need the same room at the same time?","Tell us when the house feels crowded. We’ll look at ways to make space for quiet time and time together."],
 ["Love","Finding it hard to bring up a question with your partner?","Share only what feels comfortable. We can help you put the question into words and explore it together."],
 ["Money","Weighing the cost of a renovation against a simpler change?","Tell us what you want to keep. We’ll start with the furniture and space you already have."],
 ["Education","Sitting down to study but getting distracted within minutes?","Describe what you see and hear at your desk. We’ll discuss direction, light and interruptions."],
 ["Children","Does your child’s bedroom double as a classroom?","Talk us through homework and bedtime. We’ll explore how to separate the two routines in one room."],
 ["Healing","Looking for a quiet place to reflect after a big change?","Tell us what brings you comfort. We can explore a small space for prayer or reflection in your daily routine."],
 ["A question","Unsure which service fits what you’re going through?","Start with one thing you’d like to understand. We’ll explain which kind of guidance might fit and why."]
];
export const stages=[
 ["Visit","Walk through the space with you and learn how each room is used."],
 ["Study","Look at the plan, compass directions and daily routines together."],
 ["Explain","Identify what already works and explain any concerns in plain language."],
 ["Recommend","Discuss options and the reasoning behind each suggested change."],
 ["Follow up","Check back on your questions after you’ve considered the options."]
];
// Verbatim excerpts from the practice homepage, without outcome claims.
export const reviews=[
 ["Anoop Goel","I took service from Vaastu For Happy Life, Punit Ji & Nisshu Ji both are very helpful & calm...."],
 ["Rohit Gupta","He suggested simple remedies, following which I've started feeling a difference."],
 ["Deepender Singh","Well this is my personal opinion. I am really convinced with Vaastu For HappyLife."],
 ["Anshu Singla","Amazing people with very positive aura.They help people unconditionally for happy and healthy life."]
];
export const phone="+91 96436 53294";
export const whatsapp="https://wa.me/919643653294?text=Hello%2C%20I%27d%20like%20a%20free%20first%20discussion.";
export function chatLink(topic:string,time=""){
 const selected=topic && topic!=="Not sure" && topic!=="A question";
 if(!selected&&!time)return whatsapp;
 const subject=selected?" My topic is "+topic+".":"";
 const preference=time&&time!=="Any time"?" My preferred time is "+time.toLowerCase()+" (IST).":"";
 return "https://wa.me/919643653294?text="+encodeURIComponent("Hello, I’d like a free one-to-one call."+subject+preference+" When could we talk?");
}
export const routes=[["/","01   Founders"],["/visit/","02   Site visit"],["/explore/","03   Life areas"]];
