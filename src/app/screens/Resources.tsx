import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Linking, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import themeFile from "../../theme";

type IconName =
  | "account-balance"
  | "local-library"
  | "self-improvement"
  | "event-note"
  | "people"
  | "local-hospital"
  | "laptop";

interface ResourceSection {
  title: string;
  icon: IconName;
  items: { label: string; link: string }[];
}

const resources: ResourceSection[] = [
  {
    title: "insuranceAndFinancial",
    icon: "account-balance",
    items: [
      { label: "medicaidMedicareGuides", link: "https://www.cms.gov/medicaid/eligibility" },
      { label: "financialAssistancePrograms", link: "https://www.healthcare.gov/language-resource/" },
    ],
  },
  {
    title: "healthEducation",
    icon: "local-library",
    items: [
      { label: "preventiveCare", link: "https://www.cdc.gov/prevention" },
      { label: "vaccinationsInfo", link: "https://www.cdc.gov/vaccines/" },
      { label: "chronicDiseaseGuides", link: "https://www.cdc.gov/chronicdisease/index.htm" },
    ],
  },
  {
    title: "mentalHealth",
    icon: "self-improvement",
    items: [
      { label: "mentalHealthHotline", link: "tel:988" },
      { label: "onlineTherapyOptions", link: "https://www.psychologytoday.com/us/therapists" },
      { label: "mindfulnessAndStress", link: "https://www.headspace.com/" },
    ],
  },
  {
    title: "appointmentTools",
    icon: "event-note",
    items: [
      { label: "preparingDoctorVisits", link: "https://www.cdc.gov/healthliteracy/prepare-for-visit.html" },
      { label: "bookingAppointmentsOnline", link: "https://www.healthcare.gov/find-provider/" },
      { label: "medicationHealthApps", link: "https://www.medicalnewstoday.com/articles/best-health-apps" },
    ],
  },
  {
    title: "communitySupport",
    icon: "people",
    items: [
      { label: "localSupportGroups", link: "https://www.nami.org/Support-Education/Support-Groups" },
      { label: "multiculturalHealthOrganizations", link: "https://minorityhealth.hhs.gov/" },
      { label: "onlinePatientForums", link: "https://www.medhelp.org/forums" },
    ],
  },
  {
    title: "emergencyCare",
    icon: "local-hospital",
    items: [
      { label: "localERAndUrgentCare", link: "https://www.urgentcarelocations.com/" },
      { label: "erVsPrimaryCare", link: "https://www.healthline.com/health/er-vs-urgent-care" },
      { label: "poisonControlTelehealth", link: "https://www.poison.org/" },
    ],
  },
  {
    title: "telehealth",
    icon: "laptop",
    items: [
      { label: "recommendedTelehealthApps", link: "https://www.healthline.com/health/best-telehealth-apps" },
      { label: "videoConsultMinorIllness", link: "https://www.teladoc.com/" },
      { label: "onlineSymptomCheckers", link: "https://www.webmd.com/symptoms" },
    ],
  },
];

export default function ResourcesScreen() {
  const { t } = useTranslation();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.header}>{t("resourcesHeader") || "Resources"}</Text>
      <Text style={styles.description}>
        {t("resourcesDescription") ||
          "Click on the links below to explore a variety of health and wellness resources, including insurance information, mental health support, preventive care, and online tools. Many of these resources are available in multiple languages."}
      </Text>

      {resources.map((section) => (
        <View key={section.title} style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <MaterialIcons name={section.icon} size={28} color={themeFile.colors.primary} />
            <Text style={styles.sectionTitle}>{t(section.title)}</Text>
          </View>
          {section.items.map((item, index) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.itemButton, index !== section.items.length - 1 && styles.itemBorder]}
              onPress={() => Linking.openURL(item.link)}
            >
              <Text style={styles.itemText}>{t(item.label)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeFile.colors.white,
    paddingTop: 70,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 50,
  },
  header: {
    fontSize: 28,
    fontWeight: "700",
    color: themeFile.colors.primary,
    marginBottom: 12,
    textAlign: "center",
  },
  description: {
    fontSize: 16,
    color: themeFile.colors.mid,
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 22,
  },
  sectionCard: {
    marginBottom: 20,
    backgroundColor: themeFile.colors.card,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderLeftWidth: 4,
    borderLeftColor: themeFile.colors.mid,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: themeFile.colors.mid,
    marginLeft: 8,
  },
  itemButton: {
    paddingVertical: 10,
  },
  itemText: {
    fontSize: 16,
    color: themeFile.colors.primary,
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: themeFile.colors.mid,
  },
});