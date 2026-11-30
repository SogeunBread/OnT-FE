import WeightRecordsProvider from "@/features/weight/WeightRecordsProvider";
import HeaderMain from "@/components/header_main";
import NavigationBar from "@/components/navigation/NavigationBar";
import { userTabs } from "@/constants/userTabs";
import { Tabs } from "expo-router";

export default function UserTabsLayout() {
  return (
      <WeightRecordsProvider>
      <Tabs
        tabBar={(props) => {
          const route = props.state.routes[props.state.index];
          return ["meal-record", "trainer-matching"].includes(route.name) ? null : <NavigationBar {...props} tabs={userTabs} />;
        }}
        screenOptions={{
          headerShown: true,
          header: ({ route }) => {
            const currentTab = userTabs.find((tab) => tab.name === route.name);

            return (
              <HeaderMain
                isHome={route.name === "home"}
                menuName={currentTab?.label ?? "메뉴"}
                showBorder={route.name !== "manage"}
              />
            );
          },
          tabBarShowLabel: false,
        }}
      >
        {userTabs.map(({ name }) => (
          <Tabs.Screen
            key={name}
            name={name}
            options={name === "exercise" ? { headerShown: false } : undefined}
          />
        ))}

        <Tabs.Screen
          name="trainer-matching"
          options={{
            href: null, headerShown: false,
          }}
        />
        <Tabs.Screen
          name="meal-record"
          options={{ href: null, headerShown: false }}
        />
      </Tabs>
      </WeightRecordsProvider>
  );
}
