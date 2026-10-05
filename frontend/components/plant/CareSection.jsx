import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';

// Long texts start folded to a few lines.
const FOLD_AFTER = 220;

function CareRow({ icon, tone = 'moss', title, children }) {
  const { palette } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const long = typeof children === 'string' && children.length > FOLD_AFTER;

  return (
    <View style={styles.row}>
      <View style={[styles.icon, { backgroundColor: palette[`${tone}Soft`] }]}>
        <Icon source={icon} size={20} color={palette[tone]} />
      </View>
      <View style={styles.text}>
        <Text variant="titleSmall">{title}</Text>
        <Text
          variant="bodyMedium"
          style={[styles.body, { color: palette.inkSoft }]}
          numberOfLines={long && !expanded ? 4 : undefined}
        >
          {children}
        </Text>
        {long ? (
          <Text
            variant="labelLarge"
            style={[styles.more, { color: palette.moss }]}
            onPress={() => setExpanded(!expanded)}
            accessibilityRole="button"
          >
            {expanded ? 'Show less' : 'Read more'}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

// Care guide from Plant.id, with simple defaults when a text is missing.
export default function CareSection({ plant }) {
  return (
    <View style={styles.container}>
      {plant.Description ? (
        <CareRow icon="book-open-page-variant-outline" title="About">
          {plant.Description}
        </CareRow>
      ) : null}
      <CareRow icon="water-outline" tone="rain" title="Water">
        {plant.WateringTips || `About every ${plant.WateringFrequency} days, when the top soil is dry.`}
      </CareRow>
      <CareRow icon="white-balance-sunny" title="Light">
        {plant.LightTips || plant.LightRequirement || 'Bright, indirect light.'}
      </CareRow>
      <CareRow icon="shovel" title="Soil">
        {plant.SoilTips || 'A well-draining potting mix.'}
      </CareRow>
      <CareRow icon="thermometer" title="Climate">
        {`${plant.TemperatureRequirement || '18-27°C'}, humidity ${plant.HumidityRequirement || '40-60%'}.`}
      </CareRow>
      {plant.Toxicity ? (
        <CareRow icon="paw" tone="ochre" title="Pets and children">
          {plant.Toxicity}
        </CareRow>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 20, paddingTop: 12 },
  row: { flexDirection: 'row', gap: 14 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
  body: { lineHeight: 21 },
  more: { marginTop: 4, alignSelf: 'flex-start' },
});
