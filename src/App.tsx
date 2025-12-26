import { BrowserRouter as Router, Routes, Route } from "react-router";
import SignIn from "@/pages/AuthPages/SignIn";
import SignUp from "@/pages/AuthPages/SignUp";
import NotFound from "@/pages/OtherPage/NotFound";
import UserProfiles from "@/pages/UserProfiles";
import Videos from "@/pages/UiElements/Videos";
import Images from "@/pages/UiElements/Images";
import Alerts from "@/pages/UiElements/Alerts";
import Badges from "@/pages/UiElements/Badges";
import Avatars from "@/pages/UiElements/Avatars";
import Buttons from "@/pages/UiElements/Buttons";
import LineChart from "@/pages/Charts/LineChart";
import BarChart from "@/pages/Charts/BarChart";
import Calendar from "@/pages/Calendar";
import BasicTables from "@/pages/Tables/BasicTables";
import FormElements from "@/pages/Forms/FormElements";
import Blank from "@/pages/Blank";
import AdvancedTables from "@/pages/Tables/AdvancedTables";
import AppLayout from "@/layout/AppLayout";
import Home from "@/pages/Dashboard/Home";

import Difficulty from "@/pages/ShowAttributes/Difficulty"
import Genre from "@/pages/ShowAttributes/Genre";
import Season from "@/pages/ShowAttributes/Season";

import Show from "@/pages/Show";

import Region from "@/pages/SceneAttributes/Region"
import Prefecture from "@/pages/SceneAttributes/Prefecture"
import City from "@/pages/SceneAttributes/City"

import Scene from "@/pages/Scene";
import SceneCreate from "@/pages/Scene/Create";
import SceneDetail from "@/pages/Scene/Detail";

import GameMode from "@/pages/GameMode";
import GameModeCreate from "@/pages/GameMode/Create";

import { ScrollToTop } from "@/components/common/ScrollToTop";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { setupAxiosInterceptors } from "@/lib/axios";

export default function App() {
  setupAxiosInterceptors();

  return (
    <>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Dashboard Layout */}
          <Route element={(
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          )}>
            <Route index path="/" element={<Home />} />

            {/* Others Page */}
            <Route path="/account" element={<UserProfiles />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/blank" element={<Blank />} />

            {/* Forms */}
            <Route path="/form-elements" element={<FormElements />} />

            {/* Tables */}
            <Route path="/basic-tables" element={<BasicTables />} />
            <Route path="/advanced-tables" element={<AdvancedTables />} />

            {/* Ui Elements */}
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/avatars" element={<Avatars />} />
            <Route path="/badge" element={<Badges />} />
            <Route path="/buttons" element={<Buttons />} />
            <Route path="/images" element={<Images />} />
            <Route path="/videos" element={<Videos />} />

            {/* Charts */}
            <Route path="/line-chart" element={<LineChart />} />
            <Route path="/bar-chart" element={<BarChart />} />

            {/* Show Attributes */}
            {/* Difficulty */}
            <Route path="/difficulty" element={<Difficulty />} />
            <Route path="/genre" element={<Genre />} />
            <Route path="/season" element={<Season />} />

            {/* Show */}
            <Route path="/show" element={<Show />} />

            {/* Scene Attributes */}
            <Route path="/region" element={<Region />} />
            <Route path="/prefecture" element={<Prefecture />} />
            <Route path="/city" element={<City />} />

            {/* Scene */}
            <Route path="/scene" element={<Scene />} />
            <Route path="/scene/create" element={<SceneCreate />} />
            <Route path="/scene/id/:id" element={<SceneDetail />} />
            
            {/* Game Mode */}
            <Route path="/game-mode" element={<GameMode />} />
            <Route path="/game-mode/create" element={<GameModeCreate />} />

          </Route>

          {/* Auth Layout */}
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />

          {/* Fallback Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </>
  );
}
