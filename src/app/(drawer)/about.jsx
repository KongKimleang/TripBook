import AppText from "../../components/ui/AppText";
import Card from "../../components/ui/Card";
import Screen from "../../components/ui/Screen";
import { spacing } from "../../theme/tokens";

export default function About() {
  return (
    <Screen scroll>
      <Card>
        <AppText variant="title" color="primary">TripBook</AppText>
        <AppText style={{ marginTop: spacing.sm }}>
          A shared trip app that helps friend groups plan, follow, and remember a trip
          without one person carrying the whole load.
        </AppText>
        <AppText variant="caption" color="muted" style={{ marginTop: spacing.sm }}>
          ICT 304 final project · Version 1.0
        </AppText>
      </Card>

      <Card>
        <AppText variant="subtitle">What you can do</AppText>
        <AppText color="muted" style={{ marginTop: spacing.xs }}>
          Plan trips day by day with friends, pin places on a map, split spending and see who pays whom,
          keep photos with their location, get reminders before a trip, and start from ready-made Cambodia plans.
        </AppText>
      </Card>

      <Card>
        <AppText variant="subtitle">Built with</AppText>
        <AppText color="muted" style={{ marginTop: spacing.xs }}>
          React Native, Expo, Expo Router, and Appwrite Cloud (accounts, database, and photo storage).
        </AppText>
      </Card>

      <Card>
        <AppText variant="subtitle">Photo credits</AppText>
        <AppText color="muted" style={{ marginTop: spacing.xs }}>
          Suggested-plan pictures: add the photographer names here.
        </AppText>
      </Card>
    </Screen>
  );
}