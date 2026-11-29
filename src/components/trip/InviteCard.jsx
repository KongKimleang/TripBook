import { Share, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { qrValue } from "../../lib/members";
import { spacing } from "../../theme/tokens";
import AppText from "../ui/AppText";
import Button from "../ui/Button";
import Card from "../ui/Card";

export default function InviteCard({ code, title }) {
  return (
    <Card style={{ alignItems: "center" }}>
      <AppText variant="subtitle">Invite friends</AppText>
      <AppText color="muted" style={{ textAlign: "center", marginBottom: spacing.md }}>
        Friends scan this QR code or type the code on the Join screen.
      </AppText>
      <View style={{ backgroundColor: "#FFFFFF", padding: 12, borderRadius: 12 }}>
        <QRCode value={qrValue(code)} size={150} />
      </View>
      <AppText variant="title" style={{ letterSpacing: 4, marginVertical: spacing.md }}>{code}</AppText>
      <Button
        title="Share invite"
        variant="outline"
        style={{ alignSelf: "stretch" }}
        onPress={() => Share.share({ message: `Join my trip "${title}" on TripBook. Invite code: ${code}` })}
      />
    </Card>
  );
}