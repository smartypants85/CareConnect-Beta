import { View, Text, Button, TextInput, Image } from "react-native";

export default function Home() {
  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: "white" }}>
      {/* Header */}
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 20, fontWeight: "bold" }}>CareConnect</Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Button title="Login" />
          <Button title="Sign Up" />
          <Button title="Guest" />
        </View>
      </View>

      {/* Hero Image + Intro */}
      <Image source={require("../../assets/logo.png")} style={{ height: 150, resizeMode: "contain", marginVertical: 20 }} />
      <Text style={{ fontSize: 16, marginBottom: 10 }}>
        Find free and low-cost healthcare near you
      </Text>

      {/* Search */}
      <TextInput placeholder="Search by specialty, name, or condition" style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
      <TextInput placeholder="City, State, or Zip Code" style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
      <Button title="Use My Location" />
      <Button title="SEARCH" />

      {/* How it works */}
      <View style={{ marginTop: 30 }}>
        <Text style={{ fontSize: 18, fontWeight: "bold" }}>How it Works</Text>
        <Text>1. Search for providers</Text>
        <Text>2. Compare options</Text>
        <Text>3. Get care easily</Text>
      </View>
    </View>
  );
}