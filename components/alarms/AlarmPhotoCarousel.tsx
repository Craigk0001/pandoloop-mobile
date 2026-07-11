import React, { useRef, useState } from "react";
import {
  Alert,
  Button,
  Dimensions,
  FlatList,
  Image,
  Modal,
  TouchableOpacity,
  View
} from "react-native";

interface FileType {
  preview_url: string;
  xid: string;
}

interface Props {
  files: FileType[];
  onDelete?: (fileXid: string) => void; // optional delete handler
}

export function AlarmPhotoCarousel({ files, onDelete }: Props) {
  const { width, height } = Dimensions.get("window");
  const ITEM_HEIGHT = 250;

  const [modalVisible, setModalVisible] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const modalFlatListRef = useRef<FlatList>(null);

  const openModal = (index: number) => {
    setCurrentIndex(index);
    setModalVisible(true);
    // Scroll to the tapped image
    setTimeout(() => {
      modalFlatListRef.current?.scrollToIndex({ index, animated: false });
    }, 0);
  };

  const handleDelete = () => {
    if (!onDelete) return;
    Alert.alert(
      "Delete Photo",
      "Are you sure you want to delete this photo?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            onDelete(files[currentIndex].xid);
            setModalVisible(false);
          },
        },
      ]
    );
  };

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: any }) => {
      if (viewableItems.length > 0) {
        setCurrentIndex(viewableItems[0].index);
      }
    }
  );

  const viewabilityConfig = { itemVisiblePercentThreshold: 50 };

  return (
    <View>
      {/* Carousel */}
      <FlatList
        data={files}
        horizontal
        pagingEnabled
        keyExtractor={(item) => item.xid}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <TouchableOpacity onPress={() => openModal(index)}>
            <Image
              source={{ uri: item.preview_url }}
              style={{ width, height: ITEM_HEIGHT, resizeMode: "cover" }}
            />
          </TouchableOpacity>
        )}
      />

      {/* Fullscreen Modal */}
      <Modal visible={modalVisible} transparent={false}>
        <View style={{ flex: 1, backgroundColor: "#000" }}>
          <FlatList
            ref={modalFlatListRef}
            data={files}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.xid}
            renderItem={({ item }) => (
              <Image
                source={{ uri: item.preview_url }}
                style={{ width, height, resizeMode: "contain" }}
              />
            )}
            onViewableItemsChanged={onViewableItemsChanged.current}
            viewabilityConfig={viewabilityConfig}
          />

          {/* Top Buttons */}
          <View
            style={{
              position: "absolute",
              top: 40,
              left: 20,
              right: 20,
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <Button title="Close" onPress={() => setModalVisible(false)} color="#fff" />
            <Button title="Delete" onPress={handleDelete} color="red" />
          </View>
        </View>
      </Modal>
    </View>
  );
}




// import React, { useState } from "react";
// import { Alert, Button, Dimensions, FlatList, Image, Modal, TouchableOpacity, View } from "react-native";

// interface FileType {
//   preview_url: string;
//   xid: string;
// }

// interface Props {
//   files: FileType[];
//   onDelete?: (fileXid: string) => void; // optional delete handler
// }

// export function AlarmPhotoCarousel({ files, onDelete }: Props) {
//   const { width, height } = Dimensions.get("window");
//   const ITEM_HEIGHT = 250;

//   const [modalVisible, setModalVisible] = useState(false);
//   const [currentIndex, setCurrentIndex] = useState(0);

//   const openModal = (index: number) => {
//     setCurrentIndex(index);
//     setModalVisible(true);
//   };

//   const handleDelete = () => {
//     if (!onDelete) return;
//     Alert.alert(
//       "Delete Photo",
//       "Are you sure you want to delete this photo?",
//       [
//         { text: "Cancel", style: "cancel" },
//         {
//           text: "Delete",
//           style: "destructive",
//           onPress: () => {
//             onDelete(files[currentIndex].xid);
//             setModalVisible(false);
//           },
//         },
//       ]
//     );
//   };

//   return (
//     <View>
//       <FlatList
//         data={files}
//         horizontal
//         pagingEnabled
//         keyExtractor={(item) => item.xid}
//         showsHorizontalScrollIndicator={false}
//         renderItem={({ item, index }) => (
//           <TouchableOpacity onPress={() => openModal(index)}>
//             <Image
//               source={{ uri: item.preview_url }}
//               style={{ width, height: ITEM_HEIGHT, resizeMode: "cover" }}
//             />
//           </TouchableOpacity>
//         )}
//       />

//       {/* Fullscreen Modal */}
//       <Modal visible={modalVisible} transparent={false}>
//         <View style={{ flex: 1, backgroundColor: "#000" }}>
//           <Image
//             source={{ uri: files[currentIndex].preview_url }}
//             style={{ width, height, resizeMode: "contain" }}
//           />

//           <View
//             style={{
//               position: "absolute",
//               top: 40,
//               left: 20,
//               right: 20,
//               flexDirection: "row",
//               justifyContent: "space-between",
//             }}
//           >
//             <Button title="Close" onPress={() => setModalVisible(false)} color="#fff" />
//             <Button title="Delete" onPress={handleDelete} color="red" />
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// }