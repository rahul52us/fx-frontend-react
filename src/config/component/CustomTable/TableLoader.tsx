import { Flex, Heading, Skeleton, Tbody, Td, Tr } from "@chakra-ui/react";
import SpinnerLoader from "../Loader/SpinnerLoader";

interface TableLoaderProps {
  loader: boolean;
  show: number;
  children?: React.ReactNode;
  useSkeleton?: boolean;
  columnCount?: number;
  rowCount?: number;
}

const TableLoader: React.FC<TableLoaderProps> = ({
  loader,
  show,
  children,
  useSkeleton = false,
  columnCount = 6,
  rowCount = 5,
}) => {
  if (loader) {
    if (useSkeleton) {
      return (
        <Tbody>
          {Array.from({ length: rowCount }).map((_, rowIndex) => (
            <Tr key={rowIndex}>
              {Array.from({ length: Math.max(columnCount, 1) }).map(
                (__, colIndex) => (
                  <Td key={colIndex}>
                    <Skeleton
                      height="16px"
                      borderRadius="md"
                      startColor="gray.100"
                      endColor="gray.300"
                    />
                  </Td>
                )
              )}
            </Tr>
          ))}
        </Tbody>
      );
    }

    return (
      <Tbody>
        <Tr>
          <Td colSpan={20} p={5}>
            <Flex justifyContent="center">
              <SpinnerLoader size="lg"/>
            </Flex>
          </Td>
        </Tr>
      </Tbody>
    );
  }

  if (show === 0) {
    return (
      <Tbody>
        <Tr>
          <Td colSpan={20} p={5}>
            <Flex justifyContent="center">
              <Heading fontSize="sm" color="red.400" cursor="pointer">
                No Related Data are Found
              </Heading>
            </Flex>
          </Td>
        </Tr>
      </Tbody>
    );
  }
  return <>{children}</>;
};

export default TableLoader;
