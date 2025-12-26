import { useState } from "react";
import { useForm, Controller, SubmitHandler, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Label from "@/components/form/Label";
import Select from "@/components/form/Select";
import Button from "@/components/ui/button/Button";
import ComponentCard from "@/components/common/ComponentCard";
import { gameModeSchema, type GameModeForm } from "@/schemas/gameModeSchema";
import { useApi } from "@/hooks/useApi";
import { toastAlert } from "@/components/ui/alert/ToastAlert";
import { PlusIcon, TrashBinIcon } from "@/icons";

import type { GameMode } from "@/types/gameMode";
import type { Difficulty } from "@/types/difficulty";
import type { Show } from "@/types/show";
import type { Region } from "@/types/region";
import type { Prefecture } from "@/types/prefecture";
import type { City } from "@/types/city";

export default function GameModeCreate() {
  const navigate = useNavigate();
  const [showSearch, setShowSearch] = useState<string | null>(null);

  // API hooks
  const gameModeApi = useApi<GameMode>("game-mode");
  const showApi = useApi<Show>("show");
  const difficultyApi = useApi<Difficulty>("difficulty");
  const regionApi = useApi<Region>("region");
  const prefectureApi = useApi<Prefecture>("prefecture");
  const cityApi = useApi<City>("city");

  // Fetch options
  const { data: showOptions = [], isFetching: isLoadingShow } = showApi.useFetchList(
    {
      limit: 0,
      search: showSearch,
    },
    {
      queryOptions: { enabled: !!showSearch }
    }
  );

  const { data: difficultyOptions = [], isFetching: isLoadingDifficulty } = difficultyApi.useFetchList({
    limit: 0,
    sortBy: "multiplier",
    sortOrder: "asc",
  });

  const { data: regionOptions = [], isFetching: isLoadingRegion } = regionApi.useFetchList({
    limit: 0,
  });

  // Form setup
  const defaultValues: GameModeForm = {
    title: "",
    description: null,
    sceneQueryConfig: {
      count: 5,
      showId: null,
      regionId: null,
      prefectureId: null,
      cityId: null,
      difficultyWeights: [],
    },
    playTimeEstimateMinutes: null,
    order: 2,
  };

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(gameModeSchema),
    defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "sceneQueryConfig.difficultyWeights",
  });

  const selectedRegionId = watch("sceneQueryConfig.regionId");
  const selectedPrefectureId = watch("sceneQueryConfig.prefectureId");
  const difficultyWeights = watch("sceneQueryConfig.difficultyWeights");

  // Fetch prefectures based on selected region
  const { data: prefectureOptions = [], isFetching: isLoadingPrefecture } = prefectureApi.useFetchList(
    {
      limit: 0,
      regionId: selectedRegionId || undefined,
    },
    {
      queryOptions: { enabled: !!selectedRegionId }
    }
  );

  // Fetch cities based on selected prefecture
  const { data: cityOptions = [], isFetching: isLoadingCity } = cityApi.useFetchList(
    {
      limit: 0,
      prefectureId: selectedPrefectureId || undefined,
    },
    {
      queryOptions: { enabled: !!selectedPrefectureId }
    }
  );

  // Calculate total weight
  const totalWeight = difficultyWeights?.reduce((sum, dw) => sum + (dw.weight || 0), 0) || 0;
  const isWeightValid = Math.abs(totalWeight - 1.0) < 0.001; // Allow small floating point errors

  // Create mutation
  const createMutation = gameModeApi.useCreate<GameModeForm, GameMode>({
    mutationOptions: {
      onSuccess: (data) => {
        toastAlert({
          variant: "success",
          title: "Create Game Mode",
          message: `New ${data?.title ? `"${data?.title}" ` : ""}game mode has been created successfully.`,
        });
        navigate("/game-mode", { replace: true });
      },
      onError: (err) =>
        toastAlert({
          variant: "error",
          title: "Error Creating Game Mode",
          message: err?.message || "Something happened, please try again later.",
        }),
    },
  });

  const onSubmit: SubmitHandler<GameModeForm> = async (values) => {
    // Validate total weight
    if (!isWeightValid && values.sceneQueryConfig.difficultyWeights.length > 0) {
      toastAlert({
        variant: "error",
        title: "Invalid Difficulty Weights",
        message: `Total weight must equal 1.0 (currently ${totalWeight.toFixed(2)})`,
      });
      return;
    }

    await createMutation.mutateAsync(values);
  };

  const handleAddDifficulty = () => {
    append({ difficultyId: "", weight: 0 });
  };

  // Get already selected difficulty IDs to filter them out
  const selectedDifficultyIds = difficultyWeights?.map(dw => dw.difficultyId) || [];

  return (
    <>
      <PageMeta
        title="Create Game Mode - Anivoy Admin"
        description="Game mode creation page for Anivoy"
      />
      <PageBreadcrumb
        items={[{ label: "List of Game Mode", to: "/game-mode" }]}
        enableBigTitle
        pageTitle="Create Game Mode"
      />
      
      <div className="md:rounded-2xl md:border md:border-gray-200 md:bg-white md:p-8 md:dark:border-gray-800 md:dark:bg-gray-900">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {/* General Information */}
          <ComponentCard
            title="General Information"
            desc="Basic game mode details"
            className="col-span-1 h-fit"
          >
            <div className="space-y-5">
              <div>
                <Label>Title</Label>
                <Input
                  type="text"
                  placeholder="Enter game mode title"
                  {...register("title")}
                  error={!!errors.title}
                  hint={errors.title?.message || ""}
                />
              </div>

              <div>
                <Label>Description</Label>
                <TextArea
                  placeholder="Enter game mode description (optional)"
                  {...register("description")}
                  error={!!errors.description}
                  hint={errors.description?.message || ""}
                />
              </div>

              <div>
                <Label>Order</Label>
                <Input
                  type="number"
                  placeholder="Enter display order"
                  {...register("order", { valueAsNumber: true })}
                  error={!!errors.order}
                  hint={errors.order?.message || "Position in the game mode list"}
                />
              </div>

              <div>
                <Label>Play Time Estimate (minutes)</Label>
                <Input
                  type="number"
                  placeholder="e.g., 10"
                  {...register("playTimeEstimateMinutes", { 
                    setValueAs: (v) => v === "" || v === null ? null : parseInt(v)
                  })}
                  error={!!errors.playTimeEstimateMinutes}
                  hint={errors.playTimeEstimateMinutes?.message || "Estimated play time"}
                />
              </div>
            </div>
          </ComponentCard>

          {/* Scene Query Config */}
          <ComponentCard
            title="Scene Configuration"
            desc="Configure scene selection criteria"
            className="col-span-1 h-fit"
          >
            <div className="space-y-5">
              <div>
                <Label>Round Count</Label>
                <Input
                  type="number"
                  placeholder="Enter number of rounds"
                  min={1}
                  max={20}
                  {...register("sceneQueryConfig.count", { valueAsNumber: true })}
                  error={!!errors.sceneQueryConfig?.count}
                  hint={errors.sceneQueryConfig?.count?.message || "Number of scenes per game (1-20)"}
                />
              </div>

              <div>
                <Label>Show (Optional)</Label>
                <Controller
                  name="sceneQueryConfig.showId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={showOptions.map((s) => ({
                        value: s.id,
                        label: s.title ?? s.alternativeTitle ?? "",
                      }))}
                      placeholder="Select show or leave empty for all"
                      value={field.value ?? undefined}
                      onChange={field.onChange}
                      clearable
                      searchable
                      loading={isLoadingShow}
                      onSearchChange={(query) =>
                        setShowSearch(typeof query === "string" && query !== "" ? query : null)
                      }
                    />
                  )}
                />
              </div>

              <div>
                <Label>Region (Optional)</Label>
                <Controller
                  name="sceneQueryConfig.regionId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={regionOptions.map((r) => ({
                        value: r.id,
                        label: r.name,
                      }))}
                      placeholder="Select region or leave empty for all"
                      value={field.value ?? undefined}
                      onChange={(value) => {
                        field.onChange(value || null);
                        setValue("sceneQueryConfig.prefectureId", null);
                        setValue("sceneQueryConfig.cityId", null);
                      }}
                      clearable
                      searchable
                      loading={isLoadingRegion}
                    />
                  )}
                />
              </div>

              <div>
                <Label>Prefecture (Optional)</Label>
                <Controller
                  name="sceneQueryConfig.prefectureId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={prefectureOptions.map((p) => ({
                        value: p.id,
                        label: p.name,
                      }))}
                      placeholder={
                        selectedRegionId
                          ? "Select prefecture or leave empty"
                          : "Select region first"
                      }
                      value={field.value ?? undefined}
                      onChange={(value) => {
                        field.onChange(value || null);
                        setValue("sceneQueryConfig.cityId", null);
                      }}
                      clearable
                      searchable
                      loading={isLoadingPrefecture}
                      disabled={!selectedRegionId}
                    />
                  )}
                />
              </div>

              <div>
                <Label>City (Optional)</Label>
                <Controller
                  name="sceneQueryConfig.cityId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={cityOptions.map((c) => ({
                        value: c.id,
                        label: c.name,
                      }))}
                      placeholder={
                        selectedPrefectureId
                          ? "Select city or leave empty"
                          : "Select prefecture first"
                      }
                      value={field.value ?? undefined}
                      onChange={field.onChange}
                      clearable
                      searchable
                      loading={isLoadingCity}
                      disabled={!selectedPrefectureId}
                    />
                  )}
                />
              </div>
            </div>
          </ComponentCard>

          {/* Difficulty Weights */}
          <ComponentCard
            title="Difficulty Weights"
            desc="Configure difficulty distribution"
            className="col-span-1 md:col-span-2 xl:col-span-1 h-fit"
            bodyClassName="space-y-4"
          >
            <div className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-3 items-start">
                  <div className="flex-1">
                    <Controller
                      name={`sceneQueryConfig.difficultyWeights.${index}.difficultyId`}
                      control={control}
                      render={({ field }) => (
                        <Select
                          options={difficultyOptions
                            .filter(d => 
                              !selectedDifficultyIds.includes(d.id) || 
                              d.id === field.value
                            )
                            .map((d) => ({
                              value: d.id,
                              label: d.name,
                            }))}
                          placeholder="Select difficulty"
                          value={field.value ?? undefined}
                          onChange={field.onChange}
                          searchable
                          loading={isLoadingDifficulty}
                        />
                      )}
                    />
                    {errors.sceneQueryConfig?.difficultyWeights?.[index]?.difficultyId && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.sceneQueryConfig.difficultyWeights[index]?.difficultyId?.message}
                      </p>
                    )}
                  </div>
                  
                  <div className="w-24">
                    <Input
                      type="number"
                      step={0.1}
                      min="0"
                      max="1"
                      placeholder="0.0"
                      {...register(`sceneQueryConfig.difficultyWeights.${index}.weight`, {
                        valueAsNumber: true,
                      })}
                      error={!!errors.sceneQueryConfig?.difficultyWeights?.[index]?.weight}
                    />
                    {errors.sceneQueryConfig?.difficultyWeights?.[index]?.weight && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.sceneQueryConfig.difficultyWeights[index]?.weight?.message}
                      </p>
                    )}
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    color="error"
                    variant="outlined"
                    onClick={() => remove(index)}
                    className="mt-0.5"
                  >
                    <TrashBinIcon className="size-4" />
                  </Button>
                </div>
              ))}

              <Button
                type="button"
                size="sm"
                variant="outlined"
                startIcon={<PlusIcon className="size-5" />}
                onClick={handleAddDifficulty}
                className="w-full"
              >
                Add Difficulty
              </Button>

              {/* Weight Summary */}
              {fields.length > 0 && (
                <div className={`p-3 rounded-lg border ${
                  isWeightValid 
                    ? 'bg-success-50 border-success-300 dark:bg-success-900/30 dark:border-success-500' 
                    : 'bg-error-50 border-error-300 dark:bg-error-900/30 dark:border-error-500'
                }`}>
                  <div className="flex justify-between items-center text-sm">
                    <span className={isWeightValid ? 'text-success-700 dark:text-success-300' : 'text-error-700 dark:text-error-300'}>
                      Total Weight:
                    </span>
                    <span className={`font-semibold ${isWeightValid ?  'text-success-700 dark:text-success-300' : 'text-error-700 dark:text-error-300'}`}>
                      {totalWeight.toFixed(2)} / 1.00
                    </span>
                  </div>
                  {!isWeightValid && (
                    <p className="mt-1 text-xs text-error-700 dark:text-error-300">
                      Weights must sum to exactly 1.00
                    </p>
                  )}
                </div>
              )}
            </div>
          </ComponentCard>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end gap-3 mt-6">
          <Button
            size="sm"
            variant="outlined"
            onClick={() => navigate("/game-mode")}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            type="button"
            onClick={handleSubmit(onSubmit)}
            loading={createMutation.isPending}
          >
            Submit
          </Button>
        </div>
      </div>
    </>
  );
}