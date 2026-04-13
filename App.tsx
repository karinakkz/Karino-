import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, SafeAreaView, Alert, ActivityIndicator } from 'react-native';
import Purchases from 'react-native-purchases';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

const LLM_API = 'https://api.venice.ai/v1/chat/completions'; // swap with any uncensored endpoint
const LLM_KEY = 'sk-XXXXXXXXXXXXXXXX'; // ← put your key here

export default function Karino() {
  const = useState<any[]>([]);
  const = useState('');
  const = useState(false);
  const = useState(false);
  const = useFonts({});

  useEffect(() => {
    SplashScreen.preventAutoHideAsync();
    Purchases.configure({ apiKey: 'YOUR_REVENUECAT_PUBLIC_KEY' }); // ← get from RevenueCat dashboard
    checkSub();
  }, []);

  const checkSub = async () => {
    const info = await Purchases.getCustomerInfo();
    setIsSubscribed(!!info.entitlements.active.karino_pro);
    if (fontsLoaded) SplashScreen.hideAsync();
  };

  const purchasePro = async () => {
    try {
      const offerings = await Purchases.getOfferings();
      const pkg = offerings.current?.availablePackages[0];
      if (pkg) {
        await Purchases.purchasePackage(pkg);
        setIsSubscribed(true);
      }
    } catch (e) {
      Alert.alert('Purchase failed', (e as any).message);
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    if (!isSubscribed && messages.length > 15) {
      Alert.alert('Karino Pro', 'Unlock unlimited messages for $4.99/month');
      return;
    }

    const userMsg = { text: input, isUser: true };
    setMessages(prev => );
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch(LLM_API, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${LLM_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: "dolphin-llama3.1-70b", // or any uncensored model
          messages: ,
          stream: false
        })
      });

      const data = await res.json();
      setMessages(prev => [...prev, { text: data.choices[0].message.content, isUser: false }]);
    } catch (e) {
      Alert.alert('Error', 'Failed to get response');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      {/* Header */}
      <View className="flex-row justify-between items-center px-6 pt-12 pb-4 bg-zinc-950 border-b border-zinc-800">
        <Text className="text-5xl font-bold text-violet-400 tracking-tighter">karino</Text>
        {!isSubscribed && (
          <TouchableOpacity onPress={purchasePro} className="bg-violet-600 px-5 py-2 rounded-3xl">
            <Text className="text-white font-bold">PRO</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView className="flex-1 px-4 pt-2">
        {messages.map((m, i) => (
          <View key={i} className={`mb-6 ${m.isUser ? 'items-end' : 'items-start'}`}>
            <View className={`max-w-[85%] px-5 py-4 rounded-3xl ${m.isUser ? 'bg-violet-600' : 'bg-zinc-800'}`}>
              <Text className="text-white text- leading-relaxed">{m.text}</Text>
            </View>
          </View>
        ))}
        {isLoading && <ActivityIndicator color="#a78bfa" size="large" />}
      </ScrollView>

      <View className="p-4 bg-zinc-900 border-t border-zinc-800">
        <View className="flex-row bg-zinc-800 rounded-3xl p-2">
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Ask me anything... no limits"
            className="flex-1 px-5 text-white text- "
            placeholderTextColor="#666"
            multiline
          />
          <TouchableOpacity onPress={sendMessage} className="bg-violet-600 w-12 h-12 rounded-2xl items-center justify-center">
            <Text className="text-white text-2xl">↑</Text>
          </TouchableOpacity>
        </View>
        {!isSubscribed && <Text className="text-center text-zinc-500 text-xs mt-2">15 free messages • Upgrade for unlimited</Text>}
      </View>
    </SafeAreaView>
  );
}
