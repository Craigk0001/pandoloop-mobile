import { useState } from "react";
import {
  View, ScrollView,
  Image,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Button, Text } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { apiPatch } from "@/utils/apiClient";


export default function ChangeCoverPhotoScreen() {
  console.log(useLocalSearchParams)
  const { propertyId, currentPhotoUrl } = useLocalSearchParams<{
    propertyId: string;
    currentPhotoUrl?: string;
  }>();

  const [image, setImage] = useState<string | null>(
    currentPhotoUrl ?? null
  );
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const uploadCoverPhoto = async () => {
    if (!image) return;

    setUploading(true);

    try {
      let file: any;

      if (image.startsWith("blob:")) {
        // WEB: fetch the blob
        const blobRes = await fetch(image);
        const blob = await blobRes.blob();

        file = new File([blob], "cover.jpg", {
          type: blob.type || "image/jpeg",
        });
      } else {
        // 📱 NATIVE
        file = {
          uri: image,
          name: "cover.jpg",
          type: "image/jpeg",
        };
      }

      const formData = new FormData();
      formData.append("file", file);

      console.log("propertyId")
      console.log(propertyId)
      console.log(formData)

      const res = await apiPatch(
        `/api/v1/property/${propertyId}/cover-photo/`,
        formData
      );

      if (!res.ok) {
        throw new Error("Upload failed");
      }

      Alert.alert("Success", "Cover photo updated");
      router.back();
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to update cover photo");
    } finally {
      setUploading(false);
    }
  };


  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Change Cover Photo</Text>

      {image ? (
        <Image source={{ uri: image }} style={styles.image} />
      ) : (
        <View style={styles.placeholder}>
          <Text>No cover photo</Text>
        </View>
      )}

      <Button title="Choose Photo" onPress={pickImage} />

      <View style={{ height: 16 }} />

      {uploading ? (
        <ActivityIndicator />
      ) : (
        <Button
          title="Save Cover Photo"
          onPress={uploadCoverPhoto}
          disabled={!image}
        />
      )}
    </ScrollView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  image: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    marginBottom: 16,
  },
  placeholder: {
    height: 220,
    borderRadius: 12,
    backgroundColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
});