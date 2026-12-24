import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Badge,
  Box,
  Button,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  Grid,
  HStack,
  Text,
  useDisclosure,
} from "@chakra-ui/react";
import { normalizeDateForCompare } from "../../../../pages/Dashboard/utils/function";

interface EditLogEntry {
  original?: Record<string, any>;
  updated?: Record<string, any>;
  rowId?: string;
  status?: string;
  editDateTime?: string;
  approvalDateTime?: string;
}

interface EditLogDrawerProps {
  editLog?: EditLogEntry[];
}

const getStatusColorScheme = (status?: string) => {
  const normalized = String(status || "").toLowerCase();
  if (normalized === "approved") return "green";
  if (normalized === "rejected") return "red";
  if (normalized === "pending") return "orange";
  return "gray";
};

const EditComparison = ({
  original,
  updated,
  depth = 0,
}: {
  original?: Record<string, any>;
  updated?: Record<string, any>;
  depth?: number;
}) => {
  const allKeys = Array.from(
    new Set([
      ...Object.keys(original || {}),
      ...Object.keys(updated || {}),
    ])
  );

  return (
    <Box>
      {allKeys.map((key) => {
        if (key === "rowId") return null;

        const oldVal = original?.[key];
        const newVal = updated?.[key];

        if (Array.isArray(newVal) || Array.isArray(oldVal)) {
          const arr = Array.isArray(newVal) ? newVal : oldVal || [];
          return (
            <Box
              key={key}
              mt={2}
              mb={3}
              ml={depth * 4}
              p={3}
              bg="gray.50"
              borderRadius="md"
              border="1px dashed"
              borderColor="gray.300"
            >
              <Text
                fontWeight="bold"
                fontSize="xs"
                color="blue.600"
                mb={2}
                textTransform="capitalize"
              >
                {key.replace(/([A-Z])/g, " $1").trim()} ({arr.length})
              </Text>
              {arr.length === 0 ? (
                <Text fontSize="xs" color="gray.400">
                  Empty
                </Text>
              ) : (
                arr.map((item: any, index: number) => (
                  <Box
                    key={index}
                    mb={2}
                    pl={3}
                    borderLeft="2px solid"
                    borderColor="blue.200"
                  >
                    <Badge mb={1} colorScheme="blue" fontSize="10px">
                      Item {index + 1}
                    </Badge>
                    {typeof item === "object" && item !== null ? (
                      <EditComparison
                        original={oldVal?.[index] || {}}
                        updated={item}
                        depth={depth + 1}
                      />
                    ) : (
                      <Text fontSize="xs">{String(item)}</Text>
                    )}
                  </Box>
                ))
              )}
            </Box>
          );
        }

        if (
          typeof newVal === "object" &&
          newVal !== null &&
          !Array.isArray(newVal)
        ) {
          return (
            <Box key={key} ml={depth * 4} mt={2}>
              <Text fontWeight="bold" fontSize="xs" color="gray.600">
                {key.replace(/([A-Z])/g, " $1").trim()}
              </Text>
              <EditComparison
                original={oldVal}
                updated={newVal}
                depth={depth + 1}
              />
            </Box>
          );
        }

        const oldDateNorm = normalizeDateForCompare(oldVal);
        const newDateNorm = normalizeDateForCompare(newVal);
        const isModified =
          oldDateNorm && newDateNorm
            ? oldDateNorm !== newDateNorm
            : String(oldVal ?? "") !== String(newVal ?? "");

        return (
          <Grid
            key={key}
            templateColumns="1.4fr 1fr 1fr"
            gap={3}
            py={2}
            px={2}
            borderBottom="1px solid"
            borderColor="gray.100"
            bg={isModified ? "orange.50" : "transparent"}
            ml={depth * 4}
          >
            <Text
              fontSize="xs"
              fontWeight="bold"
              color="gray.500"
              textTransform="uppercase"
            >
              {key.replace(/([A-Z])/g, " $1").trim()}
            </Text>

            <Text
              fontSize="sm"
              color={isModified ? "red.500" : "gray.600"}
              textDecoration={isModified ? "line-through" : "none"}
              wordBreak="break-word"
            >
              {oldVal !== undefined && oldVal !== null && oldVal !== "" ? (
                String(oldVal)
              ) : (
                <Text as="span" color="gray.300">
                  --
                </Text>
              )}
            </Text>

            <Text
              fontSize="sm"
              fontWeight={isModified ? "bold" : "normal"}
              color={isModified ? "green.600" : "gray.800"}
              wordBreak="break-word"
            >
              {newVal !== undefined && newVal !== null && newVal !== "" ? (
                String(newVal)
              ) : (
                <Text as="span" color="gray.300">
                  --
                </Text>
              )}
            </Text>
          </Grid>
        );
      })}
    </Box>
  );
};

const EditLogDrawer = ({ editLog = [] }: EditLogDrawerProps) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const logs = Array.isArray(editLog) ? editLog : [];

  if (logs.length === 0) {
    return (
      <Text fontSize="sm" color="gray.400">
        --
      </Text>
    );
  }

  return (
    <>
      <Button
        size="xs"
        variant="outline"
        colorScheme="purple"
        fontWeight="500"
        onClick={onOpen}
      >
        Edit Log ({logs.length})
      </Button>

      <Drawer isOpen={isOpen} placement="right" onClose={onClose} size="xl">
        <DrawerOverlay />
        <DrawerContent bg="gray.50">
          <DrawerCloseButton />
          <DrawerHeader bg="white" borderBottomWidth="1px">
            <HStack spacing={2}>
              <Text>Edit History</Text>
              <Badge colorScheme="purple" borderRadius="full" px={2}>
                {logs.length}
              </Badge>
            </HStack>
          </DrawerHeader>

          <DrawerBody p={4}>
            <Accordion allowMultiple defaultIndex={[0]}>
              {logs.map((entry, index) => (
                <AccordionItem
                  key={`${entry.rowId || "log"}-${index}`}
                  bg="white"
                  border="1px solid"
                  borderColor="gray.200"
                  borderRadius="lg"
                  mb={3}
                  overflow="hidden"
                >
                  <h2>
                    <AccordionButton py={3} px={4} _hover={{ bg: "gray.50" }}>
                      <Flex
                        flex="1"
                        textAlign="left"
                        justify="space-between"
                        align="center"
                        wrap="wrap"
                        gap={2}
                        mr={2}
                      >
                        <HStack spacing={2}>
                          <Text fontWeight="600" fontSize="sm">
                            Edit #{index + 1}
                          </Text>
                          {entry.status && (
                            <Badge
                              colorScheme={getStatusColorScheme(entry.status)}
                              variant="subtle"
                              borderRadius="full"
                              px={2}
                            >
                              {entry.status}
                            </Badge>
                          )}
                        </HStack>

                        <HStack spacing={4} fontSize="xs" color="gray.500">
                          {entry.editDateTime && (
                            <Text>Edited: {entry.editDateTime}</Text>
                          )}
                          {entry.approvalDateTime && (
                            <Text>Approved: {entry.approvalDateTime}</Text>
                          )}
                        </HStack>
                      </Flex>
                      <AccordionIcon />
                    </AccordionButton>
                  </h2>

                  <AccordionPanel px={4} pb={4} pt={2}>
                    <Grid
                      templateColumns="1.4fr 1fr 1fr"
                      gap={3}
                      py={2}
                      px={2}
                      mb={1}
                      borderBottom="2px solid"
                      borderColor="gray.200"
                    >
                      <Text fontSize="xs" fontWeight="bold" color="gray.600">
                        Field
                      </Text>
                      <Text fontSize="xs" fontWeight="bold" color="gray.600">
                        Original Value
                      </Text>
                      <Text fontSize="xs" fontWeight="bold" color="gray.600">
                        New Value
                      </Text>
                    </Grid>

                    <EditComparison
                      original={entry.original}
                      updated={entry.updated}
                    />
                  </AccordionPanel>
                </AccordionItem>
              ))}
            </Accordion>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default EditLogDrawer;
