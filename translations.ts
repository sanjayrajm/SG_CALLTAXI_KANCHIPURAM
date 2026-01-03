import { Language } from './types';

export const TRANSLATIONS: Record<Language, any> = {
  [Language.ENGLISH]: {
    common: {
      back: "BACK",
      backHome: "BACK HOME",
      home: "HOME",
      about: "ABOUT US",
      services: "SERVICES",
      locations: "LOCATIONS",
      contact: "CONTACT US",
      bookNow: "BOOK NOW",
      loading: "Searching...",
      viewAll: "View All",
      moreInfo: "More Info",
      submit: "SUBMIT",
      cancel: "CANCEL",
      save: "SAVE",
      otp: "TOKEN",
      fare: "FARE",
      distance: "DISTANCE",
      ac: "AC Premium",
      nonAc: "Non-AC",
      viewFares: "VIEW FARES ➔",
      driverPortal: "Driver Portal",
      adminHub: "Admin Hub"
    },
    booking: {
      title: "RESERVE YOUR TRIP",
      subtitle: "Neural Mission Calibration Active",
      offline: "📶 Offline Mode",
      customPath: "Custom Path",
      eliteTours: "Elite Tours",
      clientName: "Client Signature",
      email: "Neural Email Address",
      origin: "Extraction Node",
      destination: "Objective Node",
      date: "Deployment Date",
      time: "T-Minus Time",
      vehicleClass: "Deployment Unit Class",
      initiate: "INITIATE DEPLOYMENT ➔",
      queueOffline: "QUEUE MISSION (OFFLINE)",
      rangeIntel: "Range Intel",
      targetYield: "Target Yield",
      scanning: "SCANNING...",
      emailPlaceholder: "pilot@neuralcore.io",
      duration: "Est. Duration",
      routeOverview: "Tactical Path"
    },
    hero: {
      title: "BEST TAXI\nSERVICE.",
      subtitle: "Kanchipuram's most trusted taxi network. Safe, professional, and on time.",
      ctaBook: "BOOK NOW",
      ctaFleet: "VIEW FLEET"
    },
    about: {
      title: "ABOUT US",
      breadcrumb: "Home // About Us",
      heading: "FEW WORDS ABOUT US..",
      description: "Kanchipuram SG Call Taxi is among the most preferred & trusted taxi/cab services brand in Kanchipuram-Cheyyar-Walajabad and nearby. The journey started in 2025 with a vision to revolutionize tactical transit through AI-powered logistics.",
      missionTitle: "OUR MISSION",
      missionText: "Our Mission is to provide excellent transport service to customers and ensure Safe & Secure transportation of associates to help in your productivity level.",
      visionTitle: "OUR VISION",
      visionText: "Our Vision is to introduce best practices, to provide best service in people Logistics and become the industry bench mark.",
      features: ["24x7 Service", "Ticket Booking", "GPS Tracking", "Room Booking", "Corporate service", "Tour Packages"],
      reviewsHeading: "CUSTOMER REVIEWS",
      reviewsSub: "SG CALL TAXI",
      reviews: [
        { name: 'SAMPATH.P', location: 'WALAJABAD', text: 'The service of cab is very good. They charge cheaper service than others.' },
        { name: 'SK VAARI FRIENDS', location: 'ARAKKONAM', text: 'Really a lowest price comparing others. I am satisfied.' },
        { name: 'MURUGESAN.E', location: 'CHEYYAR', text: 'Reliable and Safe Cab Service, I felt secure during my journey.' }
      ]
    },
    fleet: {
      heading: "OUR\nVEHICLES.",
      subheading: "Choose the right car for your travel needs."
    },
    locations: {
      heading: "SERVICE\nAREAS.",
      subheading: "38 Districts Fully Covered",
      label: "Where We Are"
    },
    contact: {
      heading: "CONTACT\nINTEL.",
      subheading: "Strategic Support Units Standing By For Signal Initiation.",
      emailAddress: "NEURAL EMAIL",
      tacticalChat: "TACTICAL CHAT",
      headquarters: "HEADQUARTERS",
      hqValue: "KANCHIPURAM, TN"
    },
    tariffs: {
      heading: "VEHICLE PRICING.",
      subheading: "Official Tariff Registry 2025",
      class: "Class",
      extraKm: "Extra KM Rate"
    }
  },
  [Language.TAMIL]: {
    common: {
      back: "பின்னால்",
      backHome: "முகப்பிற்குச் செல்க",
      home: "முகப்பு",
      about: "எங்களைப் பற்றி",
      services: "சேவைகள்",
      locations: "இடங்கள்",
      contact: "தொடர்பு கொள்ள",
      bookNow: "முன்பதிவு",
      loading: "தேடுகிறது...",
      viewAll: "அனைத்தையும் காண்க",
      moreInfo: "கூடுதல் தகவல்",
      submit: "சமர்ப்பி",
      cancel: "ரத்து செய்",
      save: "சேமி",
      otp: "கடவுச்சொல்",
      fare: "கட்டணம்",
      distance: "தூரம்",
      ac: "ஏசி பிரீமியம்",
      nonAc: "ஏசி அல்லாதது",
      viewFares: "கட்டண விவரங்கள் ➔",
      driverPortal: "டிரைவர் பக்கம்",
      adminHub: "நிர்வாக பக்கம்"
    },
    booking: {
      title: "முன்பதிவு செய்யுங்கள்",
      subtitle: "நியூரல் மிஷன் அளவுத்திருத்தம் செயலில் உள்ளது",
      offline: "📶 ஆஃப்லைன் பயன்முறை",
      customPath: "தனிப்பயன் பாதை",
      eliteTours: "சிறப்பு சுற்றுப்பயணங்கள்",
      clientName: "வாடிக்கையாளர் பெயர்",
      email: "மின்னஞ்சல் முகவரி",
      origin: "ஆரம்ப இடம்",
      destination: "சேருமிடம்",
      date: "பயண தேதி",
      time: "பயண நேரம்",
      vehicleClass: "வாகன வகை",
      initiate: "முன்பதிவைத் தொடங்கு ➔",
      queueOffline: "வரிசையில் நிறுத்து (ஆஃப்லைன்)",
      rangeIntel: "தூர விவரம்",
      targetYield: "மதிப்பிடப்பட்ட கட்டணம்",
      scanning: "தேடுகிறது...",
      emailPlaceholder: "pilot@neuralcore.io",
      duration: "நேரம்",
      routeOverview: "பயணப் பாதை"
    },
    hero: {
      title: "சிறந்த\nடாக்ஸி சேவை.",
      subtitle: "காஞ்சிபுரத்தின் மிகவும் நம்பகமான டாக்ஸி நெட்வொர்க். பாதுகாப்பான, தொழில்முறை மற்றும் சரியான நேரத்திற்கு.",
      ctaBook: "இப்பொழுதே முன்பதிவு செய்யவும்",
      ctaFleet: "வாகனங்கள்"
    },
    about: {
      title: "எங்களைப் பற்றி",
      breadcrumb: "முகப்பு // எங்களைப் பற்றி",
      heading: "எங்களைப் பற்றி சில வார்த்தைகள்..",
      description: "காஞ்சிபுரம் எஸ்ஜி கால் டாக்ஸி காஞ்சிபுரம்-செய்யார்-வாலாஜாபாத் மற்றும் சுற்றுவாரப் பகுதிகளில் மிகவும் விருப்பமான மற்றும் நம்பகமான டாக்ஸி/கேப் சேவை பிராண்டுகளில் ஒன்றாகும்.",
      missionTitle: "எங்கள் நோக்கம்",
      missionText: "வாடிக்கையாளர்களுக்கு சிறந்த போக்குவரத்து சேவையை வழங்குவதும், பாதுகாப்பான பயணத்தை உறுதி செய்வதும் எங்கள் நோக்கமாகும்.",
      visionTitle: "எங்கள் பார்வை",
      visionText: "சிறந்த நடைமுறைகளை அறிமுகப்படுத்துவதும், தொழில்துறை தர குறியீடாக மாறுவதும் எங்கள் பார்வையாகும்.",
      features: ["24x7 சேவை", "டிக்கெட் முன்பதிவு", "ஜிபிஎஸ் கண்காணிப்பு", "அறை முன்பதிவு", "கார்ப்பரேட் சேவை", "சுற்றுலா பேக்கேஜ்கள்"],
      reviewsHeading: "வாடிக்கையாளர் மதிப்புரைகள்",
      reviewsSub: "எஸ்ஜி கால் டாக்ஸி",
      reviews: [
        { name: 'சம்பத்.பி', location: 'வாலாஜாபாத்', text: 'டாக்ஸி சேவை மிகவும் சிறப்பாக உள்ளது.' },
        { name: 'எஸ்.கே வாரி நண்பர்கள்', location: 'அரக்கோணம்', text: 'மற்றவர்களுடன் ஒப்பிடும்போது உண்மையிலேயே மிகக் குறைந்த விலை.' },
        { name: 'முருகேசன்.இ', location: 'செய்யார்', text: 'நம்பகமான மற்றும் பாதுகாப்பான டாக்ஸி சேவை.' }
      ]
    },
    fleet: {
      heading: "எங்கள்\nவாகனங்கள்.",
      subheading: "தேவையான காரைத் தேர்வு செய்யவும்."
    },
    locations: {
      heading: "சேவை\nபகுதிகள்.",
      subheading: "38 மாவட்டங்கள்",
      label: "இடங்கள்"
    },
    contact: {
      heading: "தொடர்பு\nவிவரம்.",
      subheading: "உங்களுக்கு உதவ எங்கள் குழு எப்போதும் தயாராக உள்ளது.",
      emailAddress: "மின்னஞ்சல்",
      tacticalChat: "வாட்ஸ்அப்",
      headquarters: "தலைமையகம்",
      hqValue: "காஞ்சிபுரம், தமிழ்நாடு"
    },
    tariffs: {
      heading: "வாகனக் கட்டணங்கள்.",
      subheading: "கட்டணப் பட்டியல் 2025",
      class: "வகை",
      extraKm: "கூடுதல் கி.மீ கட்டணம்"
    }
  }
};