interface Student {
  name: string;
  age: number | string;
  score: number;
}

const students: Student[] = [
  {
    name: "Andi",
    age: 20,
    score: 85,
  },
  {
    name: "Budi",
    age: 19,
    score: 70,
  },
  {
    name: "Citra",
    age: "21",
    score: 90,
  },
];

function getGrade(score: number): string {
  if (score >= 80) {
    return "A";
  } else if (score >= 70) {
    return "B";
  } else {
    return "C";
  }
}

students.map((student) => {
  const grade = getGrade(student.score);
  if (student.age >= "20") {
    console.log(student.name + " - " + grade);
  }
});

let i: number = 0;
while (i < students.length) {
  console.log("Student: " + students[i].name);
  i++;
}

            <Pressable
              style={{
                backgroundColor: "#52B79B",
                paddingVertical: 12,
                paddingHorizontal: 20,
                borderRadius: 8,
                alignItems: "center",
                marginTop: 14,
              }}
              onPress={() => Alert.alert("Notifikasi", "Tombol berhasil diklik!")}
            >
              <Text style={{ color: "#ffffff", fontWeight: "bold", fontSize: 14 }}>
                ini tombol
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                {
                  backgroundColor: pressed ? "#3D967D" : "#52B79B", // Agak gelap saat ditekan
                  paddingVertical: 12,
                  paddingHorizontal: 20,
                  borderRadius: 8,
                  alignItems: "center",
                  marginTop: 14,
                  opacity: pressed ? 0.9 : 1, // Efek sedikit redup saat ditekan
                },
              ]}
              onPress={() => Alert.alert("Notifikasi", "Tombol berhasil diklik!")}
            >
              <Text style={{ color: "#ffffff", fontWeight: "bold", fontSize: 14 }}>
                ini tombol
              </Text>
            </Pressable>