import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import GameScreen from "@/screens/GameScreen";

export type RootStackParamList = {
  Game: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#000000" },
        animation: "none",
      }}
    >
      <Stack.Screen name="Game" component={GameScreen} />
    </Stack.Navigator>
  );
}
