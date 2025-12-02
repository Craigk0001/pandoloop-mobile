import {Slot, Redirect, Tabs} from 'expo-router'
import { useContext } from 'react'
import { useSelector } from "react-redux";
import { RootState } from "@/store";

import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';


export default function AppLayout(){
    const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn);

    // if (!authState.isReady) {
    //     return null
    // }

    if (!isLoggedIn) {
        <Redirect href="/login"/>
    }
    const colorScheme = useColorScheme();
    return <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        tabBarInactiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        headerTitleAlign: 'center',
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarIcon: ({ color }) => <FontAwesome5 size={24} name="user" color={color} />,
        }}
      />
    </Tabs>
    // return !isLoggedIn ? <Redirect  href="/login"/> : <Slot/>
}