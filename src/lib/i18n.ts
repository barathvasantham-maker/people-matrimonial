export type Language = 'en' | 'ta';

export interface Translations {
  buttons: {
    unlock: string;
    pay: string;
    requestPayout: string;
    signIn: string;
    signUp: string;
    signOut: string;
    save: string;
    cancel: string;
    search: string;
    viewProfile: string;
    editProfile: string;
    dashboard: string;
  };
  statuses: {
    active: string;
    draft: string;
    paused: string;
    pending: string;
    success: string;
    failed: string;
    approved: string;
    rejected: string;
  };
  errors: {
    loginFailed: string;
    signupFailed: string;
    profileNotFound: string;
    paymentFailed: string;
    insufficientBalance: string;
    unauthorized: string;
    serverError: string;
  };
  labels: {
    age: string;
    height: string;
    religion: string;
    caste: string;
    education: string;
    profession: string;
    city: string;
    maritalStatus: string;
    motherTongue: string;
    income: string;
    about: string;
    contactPhone: string;
    contactEmail: string;
    contactWhatsapp: string;
  };
  messages: {
    unlockContactDetails: string;
    paymentSuccessful: string;
    profileUpdated: string;
    pleaseSignIn: string;
    oneTimePayment: string;
  };
}

const en: Translations = {
  buttons: {
    unlock: 'Unlock Contact Details',
    pay: 'Pay Now',
    requestPayout: 'Request Payout',
    signIn: 'Sign In',
    signUp: 'Sign Up',
    signOut: 'Sign Out',
    save: 'Save',
    cancel: 'Cancel',
    search: 'Search',
    viewProfile: 'View Profile',
    editProfile: 'Edit Profile',
    dashboard: 'Dashboard',
  },
  statuses: {
    active: 'Active',
    draft: 'Draft',
    paused: 'Paused',
    pending: 'Pending',
    success: 'Success',
    failed: 'Failed',
    approved: 'Approved',
    rejected: 'Rejected',
  },
  errors: {
    loginFailed: 'Login failed. Please check your credentials.',
    signupFailed: 'Sign up failed. Please try again.',
    profileNotFound: 'Profile not found',
    paymentFailed: 'Payment failed. Please try again.',
    insufficientBalance: 'Insufficient balance',
    unauthorized: 'You are not authorized to perform this action',
    serverError: 'Server error. Please try again later.',
  },
  labels: {
    age: 'Age',
    height: 'Height',
    religion: 'Religion',
    caste: 'Caste',
    education: 'Education',
    profession: 'Profession',
    city: 'City',
    maritalStatus: 'Marital Status',
    motherTongue: 'Mother Tongue',
    income: 'Income',
    about: 'About',
    contactPhone: 'Phone',
    contactEmail: 'Email',
    contactWhatsapp: 'WhatsApp',
  },
  messages: {
    unlockContactDetails: 'Unlock contact details to connect with this profile',
    paymentSuccessful: 'Payment successful! Contact details unlocked.',
    profileUpdated: 'Profile updated successfully',
    pleaseSignIn: 'Please sign in to unlock contacts',
    oneTimePayment: 'One-time payment • Instant access • No subscription',
  },
};

const ta: Translations = {
  buttons: {
    unlock: 'தொடர்புகளைத் திறக்க',
    pay: 'இப்போது பணம் செலுத்துங்கள்',
    requestPayout: 'பணம் எடுப்பதற்கான கோரிக்கை',
    signIn: 'உள்நுழைக',
    signUp: 'பதிவு செய்க',
    signOut: 'வெளியேறு',
    save: 'சேமி',
    cancel: 'ரத்து செய்',
    search: 'தேடு',
    viewProfile: 'சுயவிவரத்தைக் காண்க',
    editProfile: 'சுயவிவரத்தைத் திருத்து',
    dashboard: 'முகப்புப் பலகை',
  },
  statuses: {
    active: 'செயலில்',
    draft: 'வரைவு',
    paused: 'இடைநிறுத்தப்பட்டது',
    pending: 'நிலுவையில்',
    success: 'வெற்றி',
    failed: 'தோல்வி',
    approved: 'அனுமதிக்கப்பட்டது',
    rejected: 'நிராகரிக்கப்பட்டது',
  },
  errors: {
    loginFailed: 'உள்நுழைவு தோல்வியடைந்தது. உங்கள் சான்றுகளைச் சரிபார்க்கவும்.',
    signupFailed: 'பதிவு தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும்.',
    profileNotFound: 'சுயவிவரம் கிடைக்கவில்லை',
    paymentFailed: 'பணம் செலுத்துதல் தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும்.',
    insufficientBalance: 'போதுமான இருப்பு இல்லை',
    unauthorized: 'இந்தச் செயலைச் செய்ய உங்களுக்கு அதிகாரம் இல்லை',
    serverError: 'சேவையக பிழை. பின்னர் மீண்டும் முயற்சிக்கவும்.',
  },
  labels: {
    age: 'வயது',
    height: 'உயரம்',
    religion: 'மதம்',
    caste: 'சாதி',
    education: 'கல்வி',
    profession: 'தொழில்',
    city: 'நகரம்',
    maritalStatus: 'திருமண நிலை',
    motherTongue: 'தாய்மொழி',
    income: 'வருமானம்',
    about: 'பற்றி',
    contactPhone: 'தொலைபேசி',
    contactEmail: 'மின்னஞ்சல்',
    contactWhatsapp: 'வாட்ஸ்அப்',
  },
  messages: {
    unlockContactDetails: 'இந்த சுயவிவரத்துடன் தொடர்பு கொள்ள தொடர்பு விவரங்களைத் திறக்கவும்',
    paymentSuccessful: 'பணம் செலுத்துதல் வெற்றிகரமாக முடிந்தது! தொடர்பு விவரங்கள் திறக்கப்பட்டன.',
    profileUpdated: 'சுயவிவரம் வெற்றிகரமாக புதுப்பிக்கப்பட்டது',
    pleaseSignIn: 'தொடர்புகளைத் திறக்க உள்நுழைக',
    oneTimePayment: 'ஒரு முறை பணம் செலுத்துதல் • உடனடி அணுகல் • சந்தா இல்லை',
  },
};

export const translations: Record<Language, Translations> = {
  en,
  ta,
};

export const getTranslation = (language: Language): Translations => {
  return translations[language] || translations.en;
};
