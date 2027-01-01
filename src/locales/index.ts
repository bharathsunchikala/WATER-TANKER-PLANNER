import i18next from "i18next";
import { useDemo } from "../store/demo";
import type { Lang } from "../types";

export const languages = { en: "English", te: "తెలుగు", hi: "हिन्दी" };
const copy = `
network|Connection lost. Check your connection and try again.|కనెక్షన్ పోయింది. మళ్లీ ప్రయత్నించండి.|कनेक्शन टूट गया। फिर कोशिश करें।
expired|Your demo session expired.|డెమో సమయం ముగిసింది.|डेमो सत्र समाप्त हो गया।
restart|Start a new demo|కొత్త డెమో ప్రారంభించు|नया डेमो शुरू करें
refresh|Refresh status|స్థితిని తనిఖీ చేయి|स्थिति फिर देखें
retryBooking|Retry same booking|అదే బుకింగ్ మళ్లీ ప్రయత్నించు|वही बुकिंग फिर आज़माएँ
conflict|Update declined. Refresh before trying again.|మళ్లీ ప్రయత్నించే ముందు స్థితిని తనిఖీ చేయండి.|फिर कोशिश करने से पहले स्थिति देखें।
loading|Updating demo…|మారుస్తున్నాం…|अपडेट हो रहा है…
sufficient|No tanker needed now. Check again when the reserve is within 12 hours and there is room to refill.|ఇప్పుడు ట్యాంకర్ అవసరం లేదు. నిల్వకు 12 గంటల లోపు ఉన్నప్పుడు ఖాళీ చూసి ప్రయత్నించండి.|अभी टैंकर की ज़रूरत नहीं है। रिज़र्व तक 12 घंटे से कम समय और टंकी में जगह होने पर फिर देखें।
expires|Quote valid until|ధర చెల్లుబాటు|भाव मान्य है
refreshQuotes|Refresh expired quotes|కొత్త ధరలు చూడు|नए भाव देखें
needsHelp|No eligible tanker can arrive in time. Contact the administrator.|సమయానికి ట్యాంకర్ రాదు. నిర్వాహకుడిని సంప్రదించండి.|समय पर टैंकर उपलब्ध नहीं है। प्रशासक से संपर्क करें।
cancelled|Booking cancelled|బుకింగ్ రద్దయింది|बुकिंग रद्द हुई
sensorOff|Sensor offline. Verify the reading manually.|సెన్సార్ ఆఫ్‌లో ఉంది. స్థాయి తనిఖీ చేయండి.|सेंसर बंद है। स्तर की जाँच करें।
sensor offline|Sensor offline|సెన్సార్ ఆఫ్‌లో ఉంది|सेंसर बंद है
unavailable|Unavailable|అందుబాటులో లేదు|अनुपलब्ध
unsuitable water|Unsuitable water|పనికిరాని నీరు|अनुपयुक्त पानी
reliability below 90%|Reliability below 90%|నమ్మకం 90% కంటే తక్కువ|विश्वसनीयता 90% से कम
insufficient storage|Insufficient tank space|ట్యాంకులో స్థలం లేదు|टंकी में जगह नहीं
over budget|Over budget|బడ్జెట్ మించింది|बजट से अधिक
arrives after reserve|Arrives after reserve|నిల్వ తర్వాత వస్తుంది|रिज़र्व के बाद पहुँचेगा
high|High|అధికం|गंभीर
medium|Medium|మధ్యస్థం|मध्यम
highDemand|High water demand|అధిక నీటి వాడకం|ज़्यादा खपत
consume|Advance one hour|ఒక గంట ముందుకు|एक घंटा आगे
supply|Add 1,000 L|1,000 L చేర్చు|1,000 L जोड़ें
sensor|Sensor failure|సెన్సార్ వైఫల్యం|सेंसर विफलता
fixed|Fixed rate|స్థిర వాడకం|स्थिर दर
trained|ML forecast|ML అంచనా|ML अनुमान
sessionUse|Session consumption|మొత్తం వాడకం|सत्र की खपत
sessionSpent|Session expenditure|మొత్తం ఖర్చు|सत्र का खर्च
alertCount|Recorded anomalies|అసాధారణ ఘటనలు|असामान्य घटनाएँ
tomorrow|Next 24 hours|రాబోయే 24 గంటలు|अगले 24 घंटे
lastDay|Last 24 hours|గత 24 గంటలు|पिछले 24 घंटे
emptyUsage|Advance time in the simulator to see recorded consumption.|వాడకం చూడడానికి సిమ్యులేటర్‌లో సమయం ముందుకు జరపండి.|खपत देखने के लिए सिम्युलेटर में समय आगे बढ़ाएँ।
mlPreview|Trained on synthetic readings. Choose ML in the simulator to use this forecast for planning.|కృత్రిమ డేటాతో శిక్షణ ఇచ్చాం. అంచనా కోసం సిమ్యులేటర్‌లో ML ఎంచుకోండి.|कृत्रिम डेटा पर प्रशिक्षित। योजना के लिए सिम्युलेटर में ML चुनें।
serverSpeech|Your browser may use an online speech service. FastAPI interprets the transcript in English, Hindi or Telugu. Review each booking before confirming.|బ్రౌజర్ ఆన్‌లైన్ సేవ వాడవచ్చు. FastAPI తెలుగు, హిందీ, ఇంగ్లీష్ ఆదేశాలు చదువుతుంది. బుకింగ్ తనిఖీ చేసి నిర్ధారించండి.|ब्राउज़र ऑनलाइन सेवा इस्तेमाल कर सकता है। FastAPI हिंदी, अंग्रेज़ी और तेलुगु समझता है। पुष्टि से पहले बुकिंग जाँचें।
serverAnomaly|An isolation forest and usage thresholds flag unexpected readings. Check alerts in the administrator dashboard.|అసాధారణ వాడకం కోసం మోడల్, పరిమితులు వాడతాం. హెచ్చరికలు నిర్వాహక డాష్‌బోర్డ్‌లో చూడండి.|मॉडल और खपत की सीमाएँ असामान्य रीडिंग पहचानती हैं। प्रशासक डैशबोर्ड में चेतावनियाँ देखें।
fixed_rate|Fixed rate|స్థిర వాడకం|स्थिर दर
gradient_boosting|Gradient boosting|గ్రేడియంట్ బూస్టింగ్|ग्रेडिएंट बूस्टिंग
random_forest|Random forest|రాండమ్ ఫారెస్ట్|रैंडम फ़ॉरेस्ट
linear_regression|Linear regression|లీనియర్ రిగ్రెషన్|लीनियर रिग्रेशन
historical_mean|Historical mean|గత సగటు|ऐतिहासिक औसत
reliability|Reliability|విశ్వసనీయత|विश्वसनीयता
bookBy|Book by (simulated time)|బుక్ చేయాల్సిన సమయం (డెమో)|बुकिंग की समय सीमा (डेमो)
workspace|Workspace|కార్యస్థలం|कार्यस्थल
light|Light mode|లైట్ మోడ్|लाइट मोड
dark|Dark mode|డార్క్ మోడ్|डार्क मोड
tools|Tools & insights|సాధనాలు|उपकरण
dashboard|Dashboard|డాష్‌బోర్డ్|डैशबोर्ड
book|Book tanker|ట్యాంకర్ బుక్ చేయి|टैंकर बुक करें
track|Track tanker|ట్యాంకర్ స్థితి|टैंकर ट्रैक करें
history|Booking history|బుకింగ్ చరిత్ర|बुकिंग इतिहास
voice|Voice assistant|వాయిస్ సహాయకుడు|वॉइस सहायक
sim|IoT simulator|సెన్సార్ సిమ్యులేటర్|सेंसर सिम्युलेटर
explore|Explore AI|AI గురించి|AI को जानें
about|About project|ప్రాజెక్ట్ గురించి|परियोजना के बारे में
demo|Demo Mode|డెమో మోడ్|डेमो मोड
reset|Reset demo|డెమో రీసెట్|डेमो रीसेट करें
start|Start interactive demo|డెమో ప్రారంభించు|डेमो शुरू करें
caretaker|Caretaker|సంరక్షకుడు|देखभालकर्ता
supplier|Supplier|సరఫరాదారు|आपूर्तिकर्ता
admin|Administrator|నిర్వాహకుడు|प्रशासक
caretakerTitle|Caretaker dashboard|సంరక్షకుని డాష్‌బోర్డ్|देखभालकर्ता डैशबोर्ड
adminTitle|Admin dashboard|నిర్వాహక డాష్‌బోర్డ్|प्रशासक डैशबोर्ड
supplierTitle|Supplier dashboard|సరఫరాదారు డాష్‌బోర్డ్|आपूर्तिकर्ता डैशबोर्ड
level|Water level|నీటి మట్టం|जल स्तर
adjust|Adjust level|మట్టం మార్చు|स्तर बदलें
available|Available water|అందుబాటులో నీరు|उपलब्ध पानी
time|Time to reserve|నిల్వకు మిగిలిన సమయం|रिज़र्व तक समय
rate|Hourly usage|గంటకు వినియోగం|प्रति घंटे खपत
reserve|Safety reserve|సురక్షిత నిల్వ|सुरक्षित भंडार
hours|hours|గంటలు|घंटे
hr|hr|గం.|घं.
low|Low water|నీరు తక్కువ|पानी कम
safe|Water level is healthy|నీరు సరిపోతుంది|जल स्तर सामान्य है
warning|Book a tanker soon to avoid a shortage.|కొరత రాకుండా త్వరగా ట్యాంకర్ బుక్ చేయండి.|कमी से बचने के लिए जल्द टैंकर बुक करें।
criticalAlert|Safety reserve reached. Limit water use.|నిల్వకు చేరింది. వాడకం తగ్గించండి.|रिज़र्व स्तर आ गया है। उपयोग कम करें।
listen|Listen|వినండి|सुनें
tap|Tap to speak|మాట్లాడటానికి నొక్కండి|बोलने के लिए दबाएँ
listening|Listening…|వింటున్నాను…|सुन रहा हूँ…
thinking|Processing…|పరిశీలిస్తున్నాను…|सोच रहा हूँ…
type|Type a command…|ఆదేశం టైప్ చేయండి…|आदेश लिखें…
example|Try saying|ఇలా చెప్పండి|कहकर देखें
qBook|Book a water tanker|వాటర్ ట్యాంకర్ బుక్ చేయి|पानी का टैंकर बुक करो
qWater|How much water is remaining?|నీళ్లు ఎంత ఉన్నాయి?|कितना पानी बचा है?
qTrack|Track my tanker|ట్యాంకర్ ఎక్కడ ఉంది?|मेरा टैंकर कहाँ है?
qCheap|Show cheapest tanker|చౌక ట్యాంకర్ చూపించు|सस्ता टैंकर दिखाओ
qLevel|Tank is half full|సంపులో పావు వంతు నీళ్లు ఉన్నాయి|टंकी आधी भरी है
try|Try a command|ఒక ఆదేశం ఎంచుకోండి|कोई आदेश चुनें
help|I couldn’t understand. Try one of the examples.|అర్థం కాలేదు. ఉదాహరణ ఎంచుకోండి.|समझ नहीं आया। एक उदाहरण चुनें।
micError|Speech unavailable. Type or choose a command below.|మాటలు అందలేదు. టైప్ చేయండి లేదా ఎంచుకోండి.|आवाज़ नहीं मिली। लिखें या आदेश चुनें।
noAudio|Audio unavailable. Read the response below.|ఆడియో లేదు. జవాబు చదవండి.|ऑडियो उपलब्ध नहीं है। जवाब पढ़ें।
clear|Clear conversation|చాట్ తొలగించు|बातचीत मिटाएँ
send|Send|పంపు|भेजें
replay|Replay|మళ్ళీ వినండి|दोबारा सुनें
recommended|Recommended tanker|సూచించిన ట్యాంకర్|सुझाया गया टैंकर
all|View all suppliers|అందరూ చూడండి|सभी देखें
best|Best match|ఉత్తమ ఎంపిక|सबसे उपयुक्त
cheapest|Lowest price|తక్కువ ధర|सबसे कम दाम
reason|Lowest price that arrives before you reach reserve.|నిల్వకు ముందే వచ్చే అతి చౌక ట్యాంకర్.|रिज़र्व से पहले पहुँचने वाला सबसे सस्ता टैंकर।
late|Arrives after reserve. Reduce use now.|నిల్వ తర్వాత వస్తుంది. వాడకం తగ్గించండి.|रिज़र्व के बाद पहुँचेगा। उपयोग कम करें।
fast|Fastest eligible option.|త్వరగా వచ్చే ఎంపిక.|सबसे तेज़ विकल्प।
saves|You save|ఆదా|आपकी बचत
vs|vs. highest eligible price|అత్యధిక ధరతో పోలిస్తే|सबसे ऊँचे योग्य दाम से
eta|Arrival in|రాక|पहुँचने में
price|Total price|మొత్తం ధర|कुल कीमत
quantity|Quantity|పరిమాణం|मात्रा
address|Delivery address|చిరునామా|पता
review|Review booking|బుకింగ్ చూడండి|बुकिंग जाँचें
confirm|Confirm booking|బుకింగ్ నిర్ధారించు|बुकिंग की पुष्टि करें
cancelBooking|Cancel booking|రద్దు చేయి|बुकिंग रद्द करें
cancel|Cancel|రద్దు|रद्द करें
save|Save changes|మార్పులు భద్రపరచు|बदलाव सहेजें
saved|Changes saved|మార్పులు భద్రపరచబడ్డాయి|बदलाव सहेजे गए
offline|Unavailable|అందుబాటులో లేదు|अनुपलब्ध
over|Over budget|బడ్జెట్ మించింది|बजट से अधिक
open|Available|అందుబాటులో ఉంది|उपलब्ध
full|Tank is full|ట్యాంకు నిండింది|टंकी भरी है
none|No eligible supplier. Check availability and budget.|సరఫరాదారు లేరు. బడ్జెట్ చూడండి.|कोई योग्य आपूर्तिकर्ता नहीं। बजट जाँचें।
empty|No bookings yet|ఇంకా బుకింగ్‌లు లేవు|अभी कोई बुकिंग नहीं
noOrder|No active delivery|డెలివరీ లేదు|कोई डिलीवरी नहीं
simulated|Simulated delivery|డెమో డెలివరీ|सिम्युलेटेड डिलीवरी
submitted|Request submitted|అభ్యర్థన పంపబడింది|अनुरोध भेजा गया
accepted|Supplier accepted|ఆమోదించారు|अनुरोध स्वीकृत
dispatched|Tanker dispatched|ట్యాంకర్ బయలుదేరింది|टैंकर रवाना
onWay|On the way|దారిలో ఉంది|रास्ते में है
delivered|Delivered|అందింది|पहुँच गया
rejected|Supplier rejected|తిరస్కరించారు|अस्वीकृत
nextStep|Advance delivery|తదుపరి దశ|अगला चरण
accept|Accept booking|అంగీకరించు|स्वीकार करें
reject|Reject booking|తిరస్కరించు|अस्वीकार करें
pending|Pending orders|కొత్త ఆర్డర్లు|लंबित ऑर्डर
completed|Completed deliveries|పూర్తయినవి|पूरी डिलीवरी
earnings|Earnings|ఆదాయం|कमाई
fleet|Tanker availability|ట్యాంకర్ లభ్యత|टैंकर उपलब्धता
emergency|Emergency help|అత్యవసర సహాయం|आपात सहायता
urgent|Pause nonessential use and alert the apartment manager. Choose the fastest available supply within budget.|అనవసర వాడకం ఆపి నిర్వాహకుడికి చెప్పండి. త్వరగా వచ్చే ట్యాంకర్ ఎంచుకోండి.|गैरज़रूरी उपयोग रोकें और प्रबंधक को बताएँ। बजट में सबसे तेज़ टैंकर चुनें।
alerts|Alerts|హెచ్చరికలు|चेतावनियाँ
anomaly|Unusual consumption detected. Check for leaks.|వినియోగం ఎక్కువ. లీకులు చూడండి.|असामान्य खपत। रिसाव जाँचें।
capacity|Tank capacity|ట్యాంకు సామర్థ్యం|टंकी की क्षमता
residents|Residents|నివాసితులు|निवासी
delay|Delivery delay|అదనపు ఆలస్యం|अतिरिक्त देरी
leak|Water leakage|నీటి లీకేజీ|पानी का रिसाव
budget|Booking budget|బడ్జెట్|बजट
threshold|Low alert at|హెచ్చరిక స్థాయి|चेतावनी स्तर
approved|Approved suppliers|ఆమోదిత సరఫరాదారులు|स्वीकृत आपूर्तिकर्ता
settings|Water settings|నీటి సెట్టింగులు|पानी की सेटिंग
normal|Normal supply|సాధారణ సరఫరా|सामान्य आपूर्ति
summer|Summer shortage|వేసవి కొరత|गर्मी में कमी
critical|Critical shortage|తీవ్ర కొరత|गंभीर कमी
leakage|Unexpected leak|ఆకస్మిక లీక్|अचानक रिसाव
demand|High tanker demand|ఎక్కువ డిమాండ్|अधिक मांग
rejection|Supplier rejection|తిరస్కరణ|अस्वीकृति
readings|Simulated sensor readings|డెమో సెన్సార్ వివరాలు|सिम्युलेटेड सेंसर रीडिंग
today|Today|నేడు|आज
week|Last 7 days|గత 7 రోజులు|पिछले 7 दिन
month|Last 30 days|గత 30 రోజులు|पिछले 30 दिन
usage|Water consumption|నీటి వినియోగం|पानी की खपत
forecast|Predicted demand|అంచనా డిమాండ్|अनुमानित मांग
spent|Monthly expenditure|నెల ఖర్చు|मासिक खर्च
total|Tanker bookings|బుకింగ్‌లు|टैंकर बुकिंग
savings|Estimated savings|అంచనా ఆదా|अनुमानित बचत
trend|Consumption trend|వినియోగ ధోరణి|खपत का रुझान
daily|Daily usage|రోజువారీ వినియోగం|दैनिक खपत
comparison|Supplier comparison|సరఫరాదారుల పోలిక|आपूर्तिकर्ता तुलना
actual|Actual|వినియోగం|वास्तविक
predicted|Predicted|అంచనా|अनुमानित
resetText|Clear this demo’s orders, settings and messages?|ఆర్డర్లు, సెట్టింగులు, సందేశాలు తొలగించాలా?|ऑर्डर, सेटिंग और संदेश मिटाएँ?
demoOnly|Simulation only. No payment or real delivery.|డెమో మాత్రమే. చెల్లింపు లేదు.|केवल डेमो। कोई भुगतान नहीं।
next|Next|తదుపరి|आगे
close|Close|మూసివేయి|बंद करें
tourLevel|Demo Heights starts with 5,000 litres. At 500 litres per hour, that gives you eight hours before reaching reserve.|డెమో హైట్స్‌లో మొదట 5,000 లీటర్లు ఉంటాయి. గంటకు 500 లీటర్లు వాడితే నిల్వ స్థాయికి ఎనిమిది గంటలు పడుతుంది.|डेमो हाइट्स में शुरुआत में 5,000 लीटर हैं। हर घंटे 500 लीटर की खपत पर रिज़र्व तक आठ घंटे हैं।
tourVoice|Use the microphone, type a command or choose an example to find a tanker.|మైక్ వాడండి, టైప్ చేయండి లేదా ఉదాహరణను ఎంచుకొని ట్యాంకర్ వెతకండి.|टैंकर खोजने के लिए बोलें, लिखें या उदाहरण चुनें।
tourBook|Compare prices and arrival times. Confirm a simulated order to start tracking delivery.|ధరలు, సమయాలు పోల్చండి. బుకింగ్ నిర్ధారించి డెలివరీ స్థితి చూడండి.|दाम और समय की तुलना करें। पुष्टि के बाद डिलीवरी ट्रैक करें।
tourTrack|Watch the truck move or advance it manually. Use the role menu at the top to manage deliveries or review analytics.|ట్యాంకర్ చూడండి లేదా దశ మార్చండి. పైన పాత్ర మార్చి డెలివరీ, విశ్లేషణ చూడండి.|टैंकर देखें या अगला चरण चुनें। ऊपर भूमिका बदलकर डिलीवरी और आँकड़े देखें।
aboutIntro|JalMitra helps apartment teams in Hyderabad choose when to order water and which delivery fits their budget. Demo Heights is a fictional community of 50 flats in Madhapur.|హైదరాబాద్ అపార్ట్‌మెంట్లలో ఎప్పుడు నీరు తెప్పించాలో, బడ్జెట్‌లో ఏ ట్యాంకర్ ఎంచుకోవాలో జలమిత్ర సూచిస్తుంది. డెమో హైట్స్ మాదాపూర్‌లోని 50 ఫ్లాట్ల కల్పిత సముదాయం.|जलमित्र हैदराबाद में अपार्टमेंट टीमों को पानी मँगाने का समय और बजट में टैंकर चुनने में मदद करता है। डेमो हाइट्स माधापुर में 50 फ्लैट की काल्पनिक सोसाइटी है।
aboutDemo|Confirm a demo tanker, then switch to the supplier role to dispatch it. Administrators can inspect usage and change the reserve policy. All suppliers, readings and orders are simulated.|డెమో బుకింగ్ నిర్ధారించి సరఫరాదారుగా మారి ట్యాంకర్ పంపండి. నిర్వాహకులు వినియోగం చూసి నిల్వను మార్చవచ్చు. అన్ని వివరాలు డెమో కోసమే.|डेमो बुकिंग की पुष्टि करें और आपूर्तिकर्ता बनकर टैंकर भेजें। प्रशासक खपत देख सकते हैं और रिज़र्व बदल सकते हैं। सभी विवरण काल्पनिक हैं।
built|Built with|వాడిన సాంకేతికతలు|इस्तेमाल की गई तकनीकें
ml|Where machine learning fits|మెషీన్ లెర్నింగ్ పాత్ర|मशीन लर्निंग की भूमिका
mlInfo|The browser may use a trained speech model. JalMitra uses rules for demand and ordering. Training a forecast model would require measured readings, occupancy and delivery records, with later dates held back for evaluation. Charts use synthetic examples.|బ్రౌజర్ మాట గుర్తించడానికి శిక్షణ పొందిన మోడల్ వాడవచ్చు. నీటి అంచనాకు నియమాలు వాడుతున్నాం. మోడల్ శిక్షణకు నిజమైన రీడింగులు, నివాసితుల సంఖ్య, సరఫరా వివరాలు అవసరం. తర్వాతి తేదీలతో పరీక్షించాలి. గ్రాఫ్‌లలో డెమో డేటా ఉంది.|ब्राउज़र आवाज़ पहचानने के लिए प्रशिक्षित मॉडल इस्तेमाल कर सकता है। माँग और बुकिंग के लिए नियम हैं। मॉडल प्रशिक्षण के लिए वास्तविक रीडिंग, निवासी और डिलीवरी रिकॉर्ड चाहिए। बाद की तारीखों से मूल्यांकन करना होगा। चार्ट में काल्पनिक डेटा है।
formula|Hours to reserve have a minimum of zero. Usage scales from a baseline of 200 residents and includes leakage. Readings hold steady between updates.|రిజర్వుకు మిగిలిన సమయం కనీసం సున్నా. 200 మందిని ఆధారంగా తీసుకుని నివాసితుల సంఖ్య, లీకేజీతో వాడకం మారుతుంది. మార్చే వరకు నీటి మట్టం స్థిరంగా ఉంటుంది.|रिज़र्व का न्यूनतम समय शून्य है। खपत 200 निवासियों के आधार पर बदलती है और रिसाव जुड़ता है। रीडिंग अगले बदलाव तक स्थिर रहती है।
speech|Voice recognition|మాట గుర్తింపు|आवाज़ की पहचान
speechInfo|Your browser may use an online service to turn speech into text. A final transcript is matched against English, Hindi and Telugu commands. You confirm each booking yourself. The demo stores text locally and keeps no recordings.|బ్రౌజర్ ఆన్‌లైన్ సేవతో మాటలను అక్షరాలుగా మార్చవచ్చు. తుది వాక్యాన్ని తెలుగు, హిందీ, ఆంగ్ల ఆదేశాలతో పోలుస్తాం. బుకింగ్ మీరే నిర్ధారించాలి. అక్షరాలు స్థానికంగా ఉంటాయి. ఆడియో నిల్వ చేయము.|ब्राउज़र ऑनलाइन सेवा से आवाज़ को लिख सकता है। अंतिम वाक्य को हिंदी, तेलुगु और अंग्रेज़ी आदेशों से मिलाते हैं। बुकिंग की पुष्टि आप करते हैं। लिखे संदेश स्थानीय रूप से सहेजते हैं। रिकॉर्डिंग नहीं रखते।
recommendInfo|Filter unavailable, unapproved and over-budget offers. Pick the lowest price that meets the reserve deadline. If all are late, show the fastest eligible truck and a warning. Savings compare with the highest eligible quote.|అందుబాటులో ఉన్న, ఆమోదించిన, బడ్జెట్‌లోని ట్యాంకర్లలో సమయానికి వచ్చే అతి చౌకది ఎంచుకుంటాం. అన్నీ ఆలస్యమైతే వేగంగా వచ్చేది చూపిస్తాం. అర్హమైన అత్యధిక ధరతో ఆదా పోలుస్తాం.|उपलब्ध, स्वीकृत और बजट के अंदर समय पर पहुँचने वाला सबसे सस्ता टैंकर चुनते हैं। सभी देर से आएँ तो सबसे तेज़ विकल्प और चेतावनी दिखाते हैं। बचत सबसे महँगे योग्य विकल्प से तुलना है।
anomalyTitle|Anomaly detection|అసాధారణ వాడకం|असामान्य खपत की पहचान
anomalyInfo|A simulated leak or usage above 650 L/h triggers an alert. Low storage is flagged at your chosen percentage or eight hours to reserve. The simulation works without physical sensors.|లీకేజీ లేదా గంటకు 650 లీటర్ల కంటే ఎక్కువ వాడితే హెచ్చరిక వస్తుంది. నిర్ణయించిన శాతం లేదా నిల్వకు ఎనిమిది గంటలు ఉన్నప్పుడు కొరత హెచ్చరిక వస్తుంది. నిజమైన సెన్సార్లు అవసరం లేదు.|रिसाव या 650 लीटर प्रति घंटे से अधिक खपत पर चेतावनी मिलती है। चुने प्रतिशत या रिज़र्व से आठ घंटे पहले पानी कम होने की सूचना मिलती है। सेंसर की ज़रूरत नहीं है।
architecture|System architecture|వ్యవస్థ నిర్మాణం|सिस्टम संरचना
architectureInfo|React views share a Zustand store. Browser storage keeps settings and orders across refreshes. A clock advances deliveries every ten seconds. The separate FastAPI mode requests server forecasts, reports and committee data using Axios.|React పేజీలు Zustand సమాచారాన్ని పంచుకుంటాయి. బ్రౌజర్‌లో సెట్టింగులు, ఆర్డర్లు ఉంటాయి. ప్రతి పది సెకన్లకు డెలివరీ దశ మారుతుంది. FastAPI మోడ్ Axios ద్వారా అంచనాలు, నివేదికలు పొందుతుంది.|React पेज एक Zustand स्टोर साझा करते हैं। सेटिंग और ऑर्डर ब्राउज़र में रहते हैं। हर दस सेकंड पर डिलीवरी आगे बढ़ती है। FastAPI मोड Axios से अनुमान, रिपोर्ट और समिति का डेटा लेता है।
baseUse|Hourly usage for 200 residents|200 మందికి గంటకు వాడకం|200 निवासियों की प्रति घंटे खपत
invalid|Check this value|ఈ విలువను సరిచూడండి|मान जाँचें
invalidReserve|Reserve must be below capacity|నిల్వ సామర్థ్యం కంటే తక్కువగా ఉండాలి|रिज़र्व क्षमता से कम रखें
`;
const resources = Object.fromEntries(
  Object.keys(languages).map((lang, i) => [
    lang,
    {
      translation: Object.fromEntries(
        copy
          .trim()
          .split("\n")
          .map((line) => {
            const cells = line.split("|");
            return [cells[0], cells[i + 1]];
          }),
      ),
    },
  ]),
);
void i18next.init({ resources, lng: "en", fallbackLng: "en", interpolation: { escapeValue: false } });
export const translate = (lang: Lang, key: string): string => i18next.t(key, { lng: lang });
export function useT() {
  const lang = useDemo((s) => s.lang);
  return (key: string) => translate(lang, key);
}
