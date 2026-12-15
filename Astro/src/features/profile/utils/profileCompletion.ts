import { User, MotherDetails, FatherDetails, DoctorDetails } from '~/store/useAuthStore';

export interface ProfileCompletionResult {
  percent: number;
  completedCount: number;
  totalCount: number;
  ringColor: string;
  missingSections: {
    key: 'avatar' | 'mother' | 'partner' | 'medical' | 'journey';
    label: string;
    labelHi: string;
    suggestion: string;
    suggestionHi: string;
    route: string;
  }[];
}

export function getProfileCompletion(
  user: User | null,
  motherDetails: MotherDetails | null,
  fatherDetails: FatherDetails | null,
  journeyData: any,
  doctorDetails?: DoctorDetails | null
): ProfileCompletionResult {
  const hasName = Boolean(user?.name?.trim());
  const hasPhone = Boolean(user?.phone?.trim());
  const hasDob = Boolean(user?.dob || motherDetails?.dob);
  const hasCity = Boolean(user?.city || motherDetails?.city);
  const hasAvatar = Boolean(user?.avatar);
  const hasPartnerName = Boolean(user?.partnerName?.trim() || fatherDetails?.name?.trim());
  const hasPartnerMeta = Boolean(fatherDetails?.phone || fatherDetails?.dob || fatherDetails?.occupation);
  const hasBloodGroup = Boolean(user?.bloodGroup || motherDetails?.bloodGroup);
  const hasDoctor = Boolean(
    user?.doctorName ||
      motherDetails?.doctorName ||
      doctorDetails?.doctorName ||
      user?.hospitalName ||
      motherDetails?.hospitalName ||
      doctorDetails?.hospitalName
  );
  const hasVitals = Boolean(motherDetails?.emergencyContact || motherDetails?.height || motherDetails?.weight);
  const hasJourneyDates = Boolean(journeyData?.lmp_date || journeyData?.confirmed_month || journeyData?.baby_dob);

  const checks = [
    hasName,
    hasPhone,
    hasDob,
    hasCity,
    hasAvatar,
    hasPartnerName,
    hasPartnerMeta,
    hasBloodGroup,
    hasDoctor,
    hasVitals,
    hasJourneyDates,
  ];

  const completedCount = checks.filter(Boolean).length;
  const totalCount = checks.length;
  const percent = Math.round((completedCount / totalCount) * 100);

  const missingSections: ProfileCompletionResult['missingSections'] = [];

  if (!hasPartnerName || !hasPartnerMeta) {
    missingSections.push({
      key: 'partner',
      label: 'Partner Profile',
      labelHi: 'पार्टनर प्रोफ़ाइल',
      suggestion: !hasPartnerName ? 'Add Partner Name & Phone / DOB' : 'Add Partner Phone, DOB or Occupation',
      suggestionHi: !hasPartnerName ? 'पार्टनर का नाम और फ़ोन / जन्मतिथि जोड़ें' : 'पार्टनर का फ़ोन, जन्मतिथि या व्यवसाय जोड़ें',
      route: 'FatherProfile',
    });
  }

  if (!hasBloodGroup || !hasDoctor || !hasVitals) {
    missingSections.push({
      key: 'medical',
      label: 'Medical Profile',
      labelHi: 'मेडिकल प्रोफ़ाइल',
      suggestion: 'Add Blood Group, Doctor Name & Emergency Contact',
      suggestionHi: 'ब्लड ग्रुप, डॉक्टर का नाम व आपातकालीन नंबर जोड़ें',
      route: 'MedicalProfile',
    });
  }

  if (!hasDob || !hasCity) {
    missingSections.push({
      key: 'mother',
      label: 'Mother Details',
      labelHi: 'माँ का विवरण',
      suggestion: !hasDob ? 'Add Mother Date of Birth & City' : 'Add City & State',
      suggestionHi: !hasDob ? 'माँ की जन्मतिथि और शहर जोड़ें' : 'शहर और राज्य जोड़ें',
      route: 'MotherProfile',
    });
  }

  if (!hasJourneyDates) {
    missingSections.push({
      key: 'journey',
      label: 'Journey Details',
      labelHi: 'यात्रा विवरण',
      suggestion: 'Add LMP / Due Date or Baby DOB',
      suggestionHi: 'LMP / डिलीवरी तिथि या शिशु जन्मतिथि जोड़ें',
      route: 'PregnancyDetails',
    });
  }

  if (!hasAvatar) {
    missingSections.push({
      key: 'avatar',
      label: 'Profile Photo',
      labelHi: 'प्रोफ़ाइल फोटो',
      suggestion: 'Upload a Profile Photo (DP)',
      suggestionHi: 'प्रोफ़ाइल फोटो (DP) अपलोड करें',
      route: 'PICK_AVATAR',
    });
  }

  const ringColor = percent >= 85 ? '#10B981' : percent >= 50 ? '#D97706' : '#EF4444';

  return {
    percent,
    completedCount,
    totalCount,
    ringColor,
    missingSections,
  };
}
